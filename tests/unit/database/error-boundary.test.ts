import { describe, expect, it } from "vitest";
import {
  isUniqueConstraintError,
  uniqueConstraintTargetFields,
} from "../../../packages/database/src/repositories/errors";

describe("database constraint error boundary", () => {
  it("recognizes the error code without asserting unvalidated metadata", () => {
    expect(isUniqueConstraintError({ code: "P2002", meta: 14 })).toBe(true);
    expect(isUniqueConstraintError({ code: 2002 })).toBe(false);
    expect(isUniqueConstraintError(null)).toBe(false);
  });
  it("handles malformed or missing metadata without throwing or inventing fields", () => {
    expect(uniqueConstraintTargetFields({ code: "P2002", meta: 14, message: {} })).toEqual([]);
    expect(uniqueConstraintTargetFields({ code: "P2002" })).toEqual([]);
  });
  it("preserves metadata and the observed Prisma message fallback", () => {
    expect(uniqueConstraintTargetFields({ code: "P2002", meta: { target: ["email"] } })).toEqual(["email"]);
    expect(
      uniqueConstraintTargetFields({
        code: "P2002",
        message: 'Unique constraint failed on the fields: (`"shortName"`)',
      }),
    ).toEqual(["shortName"]);
  });
});
