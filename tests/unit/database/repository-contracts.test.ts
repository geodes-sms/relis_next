import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "../../../packages/database/generated/control-client/client";
import { createUserRepository } from "../../../packages/database/src/repositories/users";
import { createProjectRepository } from "../../../packages/database/src/repositories/projects";
import { createMembershipRepository } from "../../../packages/database/src/repositories/memberships";
import { PROJECT_ROLES } from "../../../packages/database/src/repositories/role";

const user = {
  id: "user-1",
  username: "reviewer",
  email: "reviewer@example.test",
  status: "ACTIVE",
  emailVerifiedAt: null,
  isApplicationAdministrator: false,
  preferredLocale: null,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};
const project = {
  id: "project-1",
  title: "Review",
  shortName: "review",
  createdByUserId: user.id,
  provisioningState: "PROVISIONING",
  description: null,
  publishedAt: null,
  archivedAt: null,
  coverImageStorageKey: null,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};
const membership = {
  id: "member-1",
  projectId: project.id,
  userId: user.id,
  role: "REVIEWER",
  status: "ACTIVE",
  addedByUserId: null,
  removedByUserId: null,
  removedReason: null,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

function fixture() {
  const delegates = {
    user: { create: vi.fn().mockResolvedValue(user), findUnique: vi.fn().mockResolvedValue(user) },
    project: {
      create: vi.fn().mockResolvedValue(project),
      findUnique: vi.fn().mockResolvedValue(project),
      update: vi.fn().mockResolvedValue({ ...project, provisioningState: "READY" }),
    },
    membership: {
      create: vi.fn().mockResolvedValue(membership),
      findUnique: vi.fn().mockResolvedValue(membership),
      findUniqueOrThrow: vi.fn().mockResolvedValue(membership),
      findMany: vi.fn().mockResolvedValue([membership]),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
    },
  };
  const client = {
    ...delegates,
    $transaction: vi.fn(async (work: (tx: typeof delegates) => Promise<unknown>) => work(delegates)),
  };
  // An intentionally partial collaborator tests query/policy contracts, not SQL or transaction atomicity.
  const prisma = client as unknown as PrismaClient;
  return {
    ...client,
    users: createUserRepository(prisma),
    projects: createProjectRepository(prisma),
    members: createMembershipRepository(prisma),
  };
}
let f: ReturnType<typeof fixture>;
beforeEach(() => {
  f = fixture();
});

describe("Control repository boundary contracts (fake persistence)", () => {
  it("creates a safe user record without selecting stored credentials", async () => {
    await expect(f.users.createUser({ username: user.username, email: user.email })).resolves.toEqual({
      ok: true,
      user,
    });
    expect(f.user.create).toHaveBeenCalledWith(
      expect.objectContaining({ select: expect.not.objectContaining({ passwordHash: true }) }),
    );
  });
  it.each(["email", "username"])("maps a %s conflict without leaking the Prisma error", async (field) => {
    f.user.create.mockRejectedValue({ code: "P2002", meta: { target: [field] } });
    await expect(f.users.createUser({ username: "taken", email: "taken@example.test" })).resolves.toEqual({
      ok: false,
      error: { type: `duplicate_${field}` },
    });
  });
  it("sanitizes an unrecognized unique constraint rather than inventing a conflict", async () => {
    f.user.create.mockRejectedValue({ code: "P2002", meta: { target: ["unknown"] } });
    await expect(f.users.createUser({ username: "a", email: "a@example.test" })).rejects.toThrow(
      "Unexpected Control DB persistence failure",
    );
  });
  it.each(["findUserByEmail", "findUserByUsername", "findUserById"] as const)(
    "returns a safe record or null from %s",
    async (method) => {
      await expect(f.users[method]("lookup")).resolves.toEqual(user);
      f.user.findUnique.mockResolvedValue(null);
      await expect(f.users[method]("absent")).resolves.toBeNull();
    },
  );
  it("creates project and pending owner membership through the same transaction collaborator", async () => {
    const input = { title: "Review", shortName: "review", createdByUserId: user.id };
    await expect(f.projects.createProjectWithOwner(input)).resolves.toMatchObject({
      ok: true,
      project,
      ownerMembership: membership,
    });
    expect(f.$transaction).toHaveBeenCalledOnce();
    expect(f.membership.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { projectId: project.id, userId: user.id, role: "PROJECT_OWNER", status: "PENDING_PROVISIONING" },
      }),
    );
  });
  it.each([
    ["shortName", "duplicate_short_name"],
    ["idempotencyKey", "duplicate_idempotency_key"],
    ["other", "unexpected"],
  ])("classifies project constraint %s", async (field, expected) => {
    f.project.create.mockRejectedValue({ code: "P2002", meta: { target: field } });
    const result = f.projects.createProjectWithOwner({
      title: "Review",
      shortName: "review",
      createdByUserId: user.id,
    });
    if (expected === "unexpected") await expect(result).rejects.toThrow("Unexpected Control DB persistence failure");
    else await expect(result).resolves.toEqual({ ok: false, error: { type: expected } });
  });
  it("classifies a missing creator and does not create a membership", async () => {
    f.project.create.mockRejectedValue({ code: "P2003" });
    await expect(
      f.projects.createProjectWithOwner({ title: "Review", shortName: "review", createdByUserId: "missing" }),
    ).resolves.toEqual({ ok: false, error: { type: "creator_not_found" } });
    expect(f.membership.create).not.toHaveBeenCalled();
  });
  it("activates only a project with exactly one pending owner", async () => {
    await expect(f.projects.activateProject(project.id)).resolves.toMatchObject({
      ok: true,
      project: { provisioningState: "READY" },
    });
    expect(f.membership.updateMany).toHaveBeenCalledWith({
      where: { projectId: project.id, role: "PROJECT_OWNER", status: "PENDING_PROVISIONING" },
      data: { status: "ACTIVE" },
    });
  });
  it("rejects activation of a missing project before updating it", async () => {
    f.project.findUnique.mockResolvedValue(null);
    await expect(f.projects.activateProject("missing")).resolves.toEqual({
      ok: false,
      error: { type: "project_not_found" },
    });
    expect(f.project.update).not.toHaveBeenCalled();
  });
  it.each([0, 2])("rejects activation when %i pending owners match", async (count) => {
    f.membership.updateMany.mockResolvedValue({ count });
    await expect(f.projects.activateProject(project.id)).resolves.toEqual({
      ok: false,
      error: { type: "owner_membership_not_pending" },
    });
  });
  it.each(["findProjectById", "findProjectByShortName"] as const)(
    "returns a project or null from %s",
    async (method) => {
      await expect(f.projects[method]("lookup")).resolves.toEqual(project);
      f.project.findUnique.mockResolvedValue(null);
      await expect(f.projects[method]("missing")).resolves.toBeNull();
    },
  );
  it("adds a member and maps expected duplicate/foreign-key outcomes", async () => {
    const input = { projectId: project.id, userId: user.id, role: "REVIEWER" as const, addedByUserId: user.id };
    await expect(f.members.addMember(input)).resolves.toEqual({ ok: true, membership });
    f.membership.create.mockRejectedValue({ code: "P2002" });
    await expect(f.members.addMember(input)).resolves.toMatchObject({ error: { type: "already_active_member" } });
    f.membership.create.mockRejectedValue({ code: "P2003" });
    await expect(f.members.addMember(input)).resolves.toMatchObject({ error: { type: "user_not_found" } });
    f.project.findUnique.mockResolvedValue(null);
    await expect(f.members.addMember(input)).resolves.toMatchObject({ error: { type: "project_not_found" } });
  });
  it("rejects owner assignment at runtime before persistence", async () => {
    // Deliberately bypass the caller type to prove the runtime defense against untrusted input.
    const role = "PROJECT_OWNER" as Parameters<typeof f.members.addMember>[0]["role"];
    await expect(
      f.members.addMember({ projectId: project.id, userId: user.id, role, addedByUserId: user.id }),
    ).resolves.toMatchObject({ error: { type: "owner_role_not_assignable" } });
    const newRole = "PROJECT_OWNER" as Parameters<typeof f.members.changeMemberRole>[1];
    await expect(f.members.changeMemberRole(membership.id, newRole)).resolves.toMatchObject({
      error: { type: "owner_role_not_assignable" },
    });
    expect(f.membership.create).not.toHaveBeenCalled();
    expect(f.membership.updateMany).not.toHaveBeenCalled();
  });
  it("guards removal and role changes in the database update predicate", async () => {
    await expect(f.members.removeMember(membership.id, user.id, "requested")).resolves.toEqual({
      ok: true,
      membership,
    });
    await expect(f.members.changeMemberRole(membership.id, "VALIDATOR")).resolves.toEqual({ ok: true, membership });
    expect(f.membership.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: membership.id, role: { not: "PROJECT_OWNER" } } }),
    );
  });
  it("distinguishes missing memberships from protected owners", async () => {
    f.membership.updateMany.mockResolvedValue({ count: 0 });
    await expect(f.members.removeMember(membership.id, user.id)).resolves.toMatchObject({
      error: { type: "cannot_remove_owner" },
    });
    await expect(f.members.changeMemberRole(membership.id, "GUEST")).resolves.toMatchObject({
      error: { type: "cannot_change_owner_role" },
    });
    f.membership.findUnique.mockResolvedValue(null);
    await expect(f.members.removeMember("absent", user.id)).resolves.toMatchObject({
      error: { type: "membership_not_found" },
    });
    await expect(f.members.changeMemberRole("absent", "GUEST")).resolves.toMatchObject({
      error: { type: "membership_not_found" },
    });
  });
  it("lists active members in a stable order using the canonical role vocabulary", async () => {
    await expect(f.members.listActiveMembers(project.id)).resolves.toEqual([membership]);
    expect(f.membership.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { projectId: project.id, status: "ACTIVE" }, orderBy: { createdAt: "asc" } }),
    );
    expect(PROJECT_ROLES).toEqual(["PROJECT_OWNER", "PROJECT_MANAGER", "REVIEWER", "VALIDATOR", "GUEST"]);
  });
});
