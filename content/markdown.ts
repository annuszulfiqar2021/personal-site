import { bio, name, profileLinks, publications } from "./site";

const link = (l: { label: string; href: string }) => `[${l.label}](${l.href})`;

// The whole site as Markdown, for agent mode and /llms.txt.
export const profileMarkdown = [
  `# ${name}`,
  ...bio.map((paragraph) =>
    paragraph
      .map((part) => {
        if (typeof part === "string") return part;
        return "href" in part ? link({ label: part.text, href: part.href }) : `**${part.text}**`;
      })
      .join(""),
  ),
  profileLinks.map((l) => `- ${link(l)}`).join("\n"),
].join("\n\n") + "\n";

export const publicationsMarkdown = [
  "## Publications",
  ...publications.map((p, i) =>
    [
      ...(p.year !== publications[i - 1]?.year ? [`### ${p.year}`, ""] : []),
      `#### ${p.title}`,
      "",
      `- ${p.venue}${p.award ? `, ${p.award}` : ""}`,
      `- ${p.authors.replaceAll("*", "\\*")}${p.note ? ` ${p.note.replaceAll("*", "\\*")}` : ""}`,
      ...(p.links.length ? [`- ${p.links.map(link).join(", ")}`] : []),
      ...(p.media ? [`- Media Coverage: ${p.media.map(link).join(", ")}`] : []),
    ].join("\n"),
  ),
].join("\n\n") + "\n";

export const markdown = `${profileMarkdown}\n${publicationsMarkdown}`;
