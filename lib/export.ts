export function sanitizeMarkdownFilename(title: string): string {
  const normalizedTitle = title.normalize("NFKC").trim();
  const safeTitle = normalizedTitle
    .replace(/[<>:"/\\|?*\u0000-\u001F\u007F]/g, "-")
    .replace(/\s*-\s*/g, "-")
    .replace(/\s+/g, " ")
    .replace(/[. ]+$/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .trim();

  return `${safeTitle || "Untitled"}.md`;
}

export function noteToMarkdown(
  content: string,
  tags: string[],
): string {
  const normalizedTags = tags
    .map((tag) => tag.trim())
    .filter(Boolean)
    .filter((tag, index, allTags) => allTags.indexOf(tag) === index);
  const frontMatter = `---\ntags: ${JSON.stringify(normalizedTags)}\n---`;

  return content ? `${frontMatter}\n\n${content}` : frontMatter;
}

export function downloadNoteAsMarkdown(
  title: string,
  content: string,
  tags: string[],
): void {
  const markdown = noteToMarkdown(content, tags);
  const blob = new Blob([markdown], {
    type: "text/markdown;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = sanitizeMarkdownFilename(title);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
