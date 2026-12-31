const URL_PATTERN = /https?:\/\/[^\s<>"']+/g;

export type NotePart = { type: "text"; value: string } | { type: "link"; value: string };

export function splitNoteLinks(text: string): NotePart[] {
  const parts: NotePart[] = [];
  let last = 0;
  for (const match of text.matchAll(URL_PATTERN)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ type: "text", value: text.slice(last, index) });
    const raw = match[0];
    const url = raw.replace(/[),.;]+$/, "");
    const trailing = raw.slice(url.length);
    parts.push({ type: "link", value: url });
    if (trailing) parts.push({ type: "text", value: trailing });
    last = index + raw.length;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
}
