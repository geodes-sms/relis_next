import { expect, it } from "vitest";
import { createControlRepositories } from "@relis/database";

it("constructs repository collaborators lazily and disconnects without opening a database connection", async () => {
  // Port 1 is intentionally unused; the unit network guard rejects any attempted connection.
  const repositories = createControlRepositories({
    CONTROL_DATABASE_URL: "postgresql://fixture:fixture@127.0.0.1:1/fixture",
  });
  try {
    expect(typeof repositories.users.createUser).toBe("function");
    expect(typeof repositories.projects.activateProject).toBe("function");
    expect(typeof repositories.memberships.changeMemberRole).toBe("function");
  } finally {
    await repositories.disconnect();
  }
});
