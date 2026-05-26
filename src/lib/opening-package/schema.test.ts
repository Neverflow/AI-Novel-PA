import { describe, expect, it } from "vitest";
import { openingPackageFixture } from "./fixtures";
import { OpeningPackageSchema } from "./schema";

describe("OpeningPackageSchema", () => {
  it("accepts a valid Chinese web-novel opening package", () => {
    const parsed = OpeningPackageSchema.parse(openingPackageFixture);
    expect(parsed.titles).toHaveLength(3);
    expect(parsed.sample_chapters[0]?.title).toBe("第一章 旧城来信");
  });

  it("rejects artifacts without golden sample chapters", () => {
    const invalid = { ...openingPackageFixture, sample_chapters: [] };
    expect(() => OpeningPackageSchema.parse(invalid)).toThrow();
  });
});
