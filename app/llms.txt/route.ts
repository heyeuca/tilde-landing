import {
  APP_STORE_URL,
  BREW_COMMAND,
  content,
  DOWNLOAD_URL,
  GITHUB_URL,
  LANG_HOME,
  LICENSE_URL,
  SITE_URL,
} from "@/lib/content";

export const dynamic = "force-static";

// /llms.txt: a plain-Markdown summary of the site for language models
// (https://llmstxt.org). Built from the same English copy as the page so it
// can't drift from what visitors read.
export function GET() {
  const t = content.en;
  const link = (label: string, href: string, note?: string) =>
    `- [${label}](${href})${note ? `: ${note}` : ""}`;

  const body = [
    "# Tilde",
    "",
    `> ${t.summary}`,
    "",
    `${t.hero.fineprint}.`,
    "",
    "## Features",
    "",
    ...t.features.items.map((f) => `- **${f.title}**: ${f.body}`),
    "",
    // The page heading ends with a period; a Markdown heading shouldn't.
    `## ${t.nonGoals.heading.replace(/[.。]$/, "")}`,
    "",
    ...t.nonGoals.list.map((n) => `- ${n}`),
    "",
    t.nonGoals.closing,
    "",
    "## FAQ",
    "",
    ...t.faq.items.flatMap((item) => [`### ${item.q}`, "", item.a, ""]),
    "## Install",
    "",
    link("Download .dmg", DOWNLOAD_URL, "latest release from GitHub"),
    ...(APP_STORE_URL ? [link("Mac App Store", APP_STORE_URL)] : []),
    `- Homebrew: \`${BREW_COMMAND}\``,
    "",
    "## Links",
    "",
    link("Source code", GITHUB_URL, "README, privacy policy, and releases"),
    link("License", LICENSE_URL, "MIT"),
    link("English", `${SITE_URL}${LANG_HOME.en}`),
    link("한국어", `${SITE_URL}${LANG_HOME.ko}`),
    link("日本語", `${SITE_URL}${LANG_HOME.ja}`),
    link("中文", `${SITE_URL}${LANG_HOME.zh}`),
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
