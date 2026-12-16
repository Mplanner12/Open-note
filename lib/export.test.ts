import { describe, expect, it } from "vitest";
import {
  noteToMarkdown,
  sanitizeMarkdownFilename,
} from "./export";

describe("Markdown export", () => {
  it("adds tags in a short front-matter block", () => {
    expect(noteToMarkdown("# Notes", ["planning", "work"]))
      .toBe('---\ntags: ["planning","work"]\n---\n\n# Notes');
  });

  it("exports an empty tag list as an empty array", () => {
    expect(noteToMarkdown("Content", []))
      .toBe('---\ntags: []\n---\n\nContent');
  });

  it("trims, removes, and de-duplicates tags", () => {
    expect(noteToMarkdown("", [" work ", "", "work"]))
      .toBe('---\ntags: ["work"]\n---');
  });

  it("creates a markdown filename from the note title", () => {
    expect(sanitizeMarkdownFilename("Sprint / Retro"))
      .toBe("Sprint-Retro.md");
  });

  it("falls back to Untitled for an unusable filename", () => {
    expect(sanitizeMarkdownFilename("   "))
      .toBe("Untitled.md");
  });
});
