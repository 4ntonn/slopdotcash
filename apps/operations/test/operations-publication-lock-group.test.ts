// spec/operations/publicationLock.md, "At most one run of an environment holds the lock, and health jobs never take it"
import { describe, expect, it } from "vitest";
import { declaredGroup } from "../src/publicationLock/group.vibe";

const citation = 'spec/operations/publicationLock.md, "At most one run of an environment holds the lock, and health jobs never take it"';

describe("declaredGroup", () => {
  it(`reads a block concurrency declaration (${citation})`, () => {
    const workflow = [
      "jobs:",
      "  deploy:",
      "    concurrency:",
      "      group: slop-production",
      "      cancel-in-progress: false",
      "    runs-on: ubuntu-24.04",
    ].join("\n");
    expect(declaredGroup(workflow, "deploy")).toEqual({ group: "slop-production", cancelInProgress: "false" });
  });

  it(`reads an inline concurrency group as not cancelling (${citation})`, () => {
    const workflow = ["jobs:", "  deploy:", "    concurrency: slop-production", "    runs-on: ubuntu-24.04"].join("\n");
    expect(declaredGroup(workflow, "deploy")).toEqual({ group: "slop-production", cancelInProgress: "false" });
  });

  it(`a trailing comment is not part of the group or the cancel flag (${citation})`, () => {
    const workflow = [
      "jobs:",
      "  deploy:",
      "    concurrency:",
      "      group: slop-production # the publication lock",
      "      cancel-in-progress: false # never cancel a holder",
      "    runs-on: ubuntu-24.04",
    ].join("\n");
    expect(declaredGroup(workflow, "deploy")).toEqual({ group: "slop-production", cancelInProgress: "false" });
  });
});
