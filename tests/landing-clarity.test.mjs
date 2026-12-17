import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");

const LOCALES = [
  { lang: "en", file: "index.html", canonical: "https://tilde.euca.co/" },
  { lang: "ko", file: "ko/index.html", canonical: "https://tilde.euca.co/ko/" },
  { lang: "ja", file: "ja/index.html", canonical: "https://tilde.euca.co/ja/" },
  { lang: "zh", file: "zh/index.html", canonical: "https://tilde.euca.co/zh/" },
];

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function readOut(relPath) {
  return fs.readFileSync(path.join(OUT, relPath), "utf8");
}

function getAttr(tag, attrName) {
  const re = new RegExp(`(?:^|\\s)${attrName}="([^"]*)"`, "i");
  const match = tag.match(re);
  return match ? decodeHtml(match[1]) : null;
}

function getMetaDescription(html) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    if (getAttr(tag, "name") === "description") {
      return getAttr(tag, "content");
    }
  }
  return null;
}

function getCanonical(html) {
  const tags = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    if (getAttr(tag, "rel") === "canonical") {
      return getAttr(tag, "href");
    }
  }
  return null;
}

function getHreflangs(html) {
  const map = {};
  const tags = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    if (getAttr(tag, "rel") === "alternate") {
      const hreflang = getAttr(tag, "hreflang");
      const href = getAttr(tag, "href");
      if (hreflang && href) map[hreflang] = href;
    }
  }
  return map;
}

const EXPECTED_FAQ_IDS = [
  "faq-what-is-tilde",
  "faq-free",
  "faq-macos-versions",
  "faq-install",
  "faq-supported-files",
  "faq-markdown-preview",
  "faq-privacy-network",
  "faq-ide",
];

function getFaqSection(html) {
  const match = html.match(/<section\b([^>]*\bclass="[^"]*\bfaq\b[^"]*"[^>]*)>([\s\S]*?)<\/section>/i);
  assert.ok(match, "Expected <section class='faq'> in exported HTML");
  return {
    attrs: match[1],
    id: getAttr(`<section ${match[1]}>`, "id"),
    innerHtml: match[2],
  };
}

function getVisibleFaqItems(html) {
  const section = getFaqSection(html);
  const items = [];
  const re = /<details\b([^>]*)>\s*<summary>\s*<h3>([\s\S]*?)<\/h3>\s*<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/gi;
  for (const m of section.innerHtml.matchAll(re)) {
    items.push({
      id: getAttr(`<details ${m[1]}>`, "id"),
      className: getAttr(`<details ${m[1]}>`, "class"),
      q: decodeHtml(m[2]),
      a: decodeHtml(m[3]),
    });
  }
  return items;
}

function getAllElementIds(html) {
  const withoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const ids = [];
  for (const tagMatch of withoutScripts.matchAll(/<[a-z][^>]*>/gi)) {
    const id = getAttr(tagMatch[0], "id");
    if (id) ids.push(id);
  }
  return ids;
}

function getJsonLd(html) {
  const matches = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(matches.length, 1, "Expected exactly one JSON-LD script block");
  return JSON.parse(matches[0][1]);
}

test("Slice 1: English meta description starts with Tilde free/open-source macOS text/Markdown editor identity and routes/canonical/hreflang stay intact", () => {
  const enHtml = readOut("index.html");
  const desc = getMetaDescription(enHtml);
  assert.ok(desc, "English <meta name=description> must exist");
  assert.match(
    desc,
    /^Tilde is a free, open-source macOS text and Markdown editor\b/,
    `Expected English meta description to start with Tilde free/open-source macOS text/Markdown editor identity, got: ${desc}`,
  );

  const expectedAlternates = {
    "x-default": "https://tilde.euca.co/",
    en: "https://tilde.euca.co/",
    ko: "https://tilde.euca.co/ko/",
    ja: "https://tilde.euca.co/ja/",
    zh: "https://tilde.euca.co/zh/",
  };

  for (const locale of LOCALES) {
    const html = readOut(locale.file);
    assert.equal(getCanonical(html), locale.canonical, `${locale.lang} canonical mismatch`);
    assert.deepEqual(getHreflangs(html), expectedAlternates, `${locale.lang} hreflang alternates mismatch`);
  }
});

test("Slice 2: JSON-LD SoftwareApplication author and publisher use lowercase euca across all locales without adding new schema types", () => {
  for (const locale of LOCALES) {
    const html = readOut(locale.file);
    const ld = getJsonLd(html);
    const types = ld["@graph"].map((node) => node["@type"]);
    assert.deepEqual(types, ["SoftwareApplication", "FAQPage"], `${locale.lang} schema @type list changed`);

    const app = ld["@graph"].find((node) => node["@type"] === "SoftwareApplication");
    assert.equal(app.author?.name, "euca", `${locale.lang} author.name must be lowercase euca`);
    assert.equal(app.publisher?.name, "euca", `${locale.lang} publisher.name must be lowercase euca`);
    assert.equal(app.author?.url, "https://github.com/heyeuca", `${locale.lang} author.url mismatch`);
    assert.equal(app.publisher?.url, "https://github.com/heyeuca", `${locale.lang} publisher.url mismatch`);
  }
});

test("Slice 3: FAQ section has id='faq' and all 8 FAQ items have stable language-independent linkable ids synchronized with JSON-LD across all 4 locales", () => {
  for (const locale of LOCALES) {
    const html = readOut(locale.file);
    const faqSection = getFaqSection(html);
    assert.equal(faqSection.id, "faq", `${locale.lang} FAQ section must have id="faq"`);

    const allIds = getAllElementIds(html);
    assert.equal(new Set(allIds).size, allIds.length, `${locale.lang} HTML must not have duplicate element ids`);

    const visibleItems = getVisibleFaqItems(html);
    assert.equal(visibleItems.length, 8, `${locale.lang} must preserve exactly 8 FAQ items`);
    assert.deepEqual(
      visibleItems.map((it) => it.id),
      EXPECTED_FAQ_IDS,
      `${locale.lang} FAQ item ids must match stable language-independent ids`,
    );

    const ld = getJsonLd(html);
    const faqLd = ld["@graph"].find((node) => node["@type"] === "FAQPage");
    assert.equal(faqLd["@id"], `${locale.canonical}#faq`, `${locale.lang} FAQPage @id must match #faq`);
    assert.equal(faqLd.mainEntity.length, 8, `${locale.lang} JSON-LD FAQPage must have 8 questions`);

    for (let i = 0; i < 8; i++) {
      assert.equal(visibleItems[i].q, faqLd.mainEntity[i].name, `${locale.lang} FAQ #${i + 1} question mismatch between HTML and JSON-LD`);
      assert.equal(visibleItems[i].a, faqLd.mainEntity[i].acceptedAnswer.text, `${locale.lang} FAQ #${i + 1} answer mismatch between HTML and JSON-LD`);
    }
  }
});

test("Slice 4: Network FAQ in all 4 locales and llms.txt avoids blanket No/offline claims and accurately covers local processing, user-requested Apple Translation model downloads, and user-triggered direct/Homebrew update checks", () => {
  const expectations = {
    en: {
      forbiddenStart: /^(No\b|Offline\b)/i,
      forbiddenPhrases: [/The one network request/i, /translationd/i, /daemon/i, /never contacts Apple/i],
      required: [
        /no accounts/i,
        /no analytics/i,
        /no cloud storage/i,
        /local/i,
        /Apple/i,
        /Translation/i,
        /language models?/i,
        /download/i,
        /GitHub/i,
        /Homebrew/i,
        /Check for Updates/i,
      ],
    },
    ko: {
      forbiddenStart: /^(아니요|오프라인)/,
      forbiddenPhrases: [/하나뿐/, /translationd/i, /데몬/],
      required: [
        /계정/,
        /사용 통계/,
        /클라우드 저장소/,
        /로컬/,
        /Apple/,
        /번역/,
        /언어 모델/,
        /다운로드/,
        /GitHub/,
        /Homebrew/,
        /업데이트 확인/,
      ],
    },
    ja: {
      forbiddenStart: /^(いいえ|オフライン)/,
      forbiddenPhrases: [/確認だけ/, /translationd/i, /デーモン/],
      required: [
        /アカウント/,
        /利用状況/,
        /クラウドストレージ/,
        /ローカル/,
        /Apple/,
        /翻訳/,
        /言語モデル/,
        /ダウンロード/,
        /GitHub/,
        /Homebrew/,
        /アップデートを確認/,
      ],
    },
    zh: {
      forbiddenStart: /^(不会|离线)/,
      forbiddenPhrases: [/唯一的网络请求/, /translationd/i, /守护进程/],
      required: [
        /账户/,
        /使用数据/,
        /云端存储/,
        /本地/,
        /Apple/,
        /翻译/,
        /语言模型/,
        /下载/,
        /GitHub/,
        /Homebrew/,
        /检查更新/,
      ],
    },
  };

  let enNetworkAnswer = "";
  for (const locale of LOCALES) {
    const html = readOut(locale.file);
    const items = getVisibleFaqItems(html);
    const networkFaq = items.find((it) => it.id === "faq-privacy-network");
    assert.ok(networkFaq, `${locale.lang} missing #faq-privacy-network`);

    const spec = expectations[locale.lang];
    assert.doesNotMatch(networkFaq.a, spec.forbiddenStart, `${locale.lang} network FAQ must not start with blanket negative/offline claim`);
    for (const bad of spec.forbiddenPhrases) {
      assert.doesNotMatch(networkFaq.a, bad, `${locale.lang} network FAQ contains forbidden phrase ${bad}`);
    }
    for (const req of spec.required) {
      assert.match(networkFaq.a, req, `${locale.lang} network FAQ missing required detail ${req}: ${networkFaq.a}`);
    }

    if (locale.lang === "en") enNetworkAnswer = networkFaq.a;
  }

  const llmsTxt = readOut("llms.txt");
  assert.ok(llmsTxt.includes(enNetworkAnswer), "llms.txt must contain the synchronized English network FAQ answer");
});

function getFeatureCards(html) {
  const match = html.match(/<section\b[^>]*class="[^"]*\bfeatures\b[^"]*"[^>]*>([\s\S]*?)<\/section>/i);
  assert.ok(match, "Expected <section class='features'> in exported HTML");
  const cards = [];
  const re = /<div\b[^>]*class="feature"[^>]*>\s*<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>\s*<\/div>/gi;
  for (const m of match[1].matchAll(re)) {
    cards.push({ title: decodeHtml(m[1]), body: decodeHtml(m[2]) });
  }
  return cards;
}

test("Slice 5: Features and llms.txt avoid absolute performance/no-background-work-ever claims and use verified single-file focus across all 4 locales", () => {
  const forbiddenClaims = [
    /Fast, then silent/i,
    /Launches fast/i,
    /idle CPU usage is effectively zero/i,
    /No background work/i,
    /빠르게,\s*그리고 조용히/,
    /CPU 사용량은 사실상 0/,
    /백그라운드 작업/,
    /速く、そして静かに/,
    /起動は速く/,
    /CPU使用率は実質ゼロ/,
    /バックグラウンド処理/,
    /又快，又安静/,
    /启动飞快/,
    /CPU 占用几乎为零/,
    /没有后台任务/,
    /one open file(?:\s+at a time)?/i,
  ];

  const singleFilePatterns = {
    en: /focus on a single file/i,
    ko: /파일 하나/,
    ja: /ひとつのファイル/,
    zh: /单个文件/,
  };

  let enSixthFeature = null;
  for (const locale of LOCALES) {
    const html = readOut(locale.file);
    for (const bad of forbiddenClaims) {
      assert.doesNotMatch(html, bad, `${locale.lang} HTML contains forbidden absolute performance/background claim ${bad}`);
    }

    const cards = getFeatureCards(html);
    assert.equal(cards.length, 6, `${locale.lang} should preserve 6 feature cards`);
    const sixth = cards[5];
    assert.match(sixth.body, singleFilePatterns[locale.lang], `${locale.lang} 6th feature card should describe single-file focus`);
    if (locale.lang === "en") enSixthFeature = sixth;
  }

  const llmsTxt = readOut("llms.txt");
  for (const bad of forbiddenClaims) {
    assert.doesNotMatch(llmsTxt, bad, `llms.txt contains forbidden absolute performance/background claim ${bad}`);
  }
  assert.ok(
    llmsTxt.includes(`- **${enSixthFeature.title}**: ${enSixthFeature.body}`),
    "llms.txt must contain the synchronized updated 6th English feature",
  );
});

function getLangRedirectScript(html) {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const matches = scripts.filter(
    (s) => s.startsWith("(function(){") && s.includes("tilde-lang") && s.includes("location.replace"),
  );
  assert.equal(matches.length, 1, "Expected exactly one inline LANG_REDIRECT script in English index.html");
  return matches[0];
}

function runLangRedirect(script, { pathname = "/", hash = "", languages = ["en-US"], language = "en-US", storedLang = null, throwStorage = false } = {}) {
  const replaced = [];
  const sandbox = {
    location: {
      pathname,
      hash,
      replace(target) {
        replaced.push(target);
      },
    },
    navigator: {
      languages,
      language,
    },
    localStorage: {
      getItem(key) {
        if (throwStorage) throw new Error("storage disabled");
        return key === "tilde-lang" ? storedLang : null;
      },
    },
  };
  vm.runInNewContext(script, sandbox);
  return replaced;
}

test("Slice 6: English LANG_REDIRECT preserves location.hash across locale redirects while keeping baseline behavior", () => {
  const enHtml = readOut("index.html");
  const script = getLangRedirectScript(enHtml);

  assert.deepEqual(
    runLangRedirect(script, { hash: "#faq-privacy-network", languages: ["ko-KR", "en-US"] }),
    ["/ko/#faq-privacy-network"],
    "Browser locale redirect should preserve FAQ item hash",
  );
  assert.deepEqual(
    runLangRedirect(script, { hash: "#faq", languages: ["ja"] }),
    ["/ja/#faq"],
    "Browser locale redirect should preserve #faq hash",
  );
  assert.deepEqual(
    runLangRedirect(script, { hash: "#faq-install", languages: ["en-US"], storedLang: "zh" }),
    ["/zh/#faq-install"],
    "Remembered manual locale preference should preserve hash",
  );
  assert.deepEqual(
    runLangRedirect(script, { hash: "#faq-free", languages: ["ko-KR"], throwStorage: true }),
    ["/ko/#faq-free"],
    "Redirect should still preserve hash when localStorage throws",
  );
  assert.deepEqual(
    runLangRedirect(script, { hash: "", languages: ["ko-KR"] }),
    ["/ko/"],
    "Redirect without hash should keep plain locale path",
  );
  assert.deepEqual(
    runLangRedirect(script, { hash: "#faq", languages: ["ko-KR"], storedLang: "en" }),
    [],
    "Explicit English preference must not redirect",
  );
  assert.deepEqual(
    runLangRedirect(script, { pathname: "/ko/", hash: "#faq", languages: ["ja"] }),
    [],
    "Non-root pathname must not redirect",
  );
});

test("Slice 7: Network FAQ across all 4 locales and llms.txt avoids exhaustive two-action claims while asserting example framing and user-trigger semantics", () => {
  const specs = {
    en: {
      forbidden: [
        /\b(?:only\s+|exactly\s+)?two\b[\s\S]{0,40}\b(?:actions?|requests?|cases?|things?)\b/i,
        /\b(?:only|just)\s+two\b/i,
      ],
      required: [
        /\b(?:for example|such as)\b/i,
        /user-triggered/i,
        /choosing to translate/i,
        /choosing Check for Updates/i,
      ],
    },
    ko: {
      forbidden: [/두\s*가지/, /2\s*가지/],
      required: [/예를 들어/, /사용자가 직접/, /직접 선택/],
    },
    ja: {
      forbidden: [/2つ/, /二つ/, /2件/, /二件/],
      required: [/例えば/, /ユーザーの操作/, /自分で選んだ/],
    },
    zh: {
      forbidden: [/只有两/, /两项/, /两个/, /2项/, /2个/],
      required: [/例如/, /主动触发/, /主动选择/],
    },
  };

  for (const locale of LOCALES) {
    const html = readOut(locale.file);
    const networkFaq = getVisibleFaqItems(html).find((it) => it.id === "faq-privacy-network");
    assert.ok(networkFaq, `${locale.lang} missing #faq-privacy-network`);

    const spec = specs[locale.lang];
    for (const bad of spec.forbidden) {
      assert.doesNotMatch(
        networkFaq.a,
        bad,
        `${locale.lang} network FAQ must not imply an exhaustive two-action list (${bad}): ${networkFaq.a}`,
      );
    }
    for (const req of spec.required) {
      assert.match(
        networkFaq.a,
        req,
        `${locale.lang} network FAQ missing example/user-trigger phrasing (${req}): ${networkFaq.a}`,
      );
    }
  }

  const llmsTxt = readOut("llms.txt");
  for (const bad of specs.en.forbidden) {
    assert.doesNotMatch(llmsTxt, bad, `llms.txt must not imply an exhaustive two-action list (${bad})`);
  }
});

test("Slice 8: package.json test script always runs npm run build before node --test tests/landing-clarity.test.mjs", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.equal(
    pkg.scripts?.test,
    "npm run build && node --test tests/landing-clarity.test.mjs",
    "package.json scripts.test must build before running landing-clarity tests",
  );
});

test("Slice 9: HTML id parsing matches only whitespace-delimited id attributes and ignores data-id and body text", () => {
  assert.equal(getAttr('<div data-id="fake">', "id"), null, "getAttr must not match data-id");
  assert.equal(getAttr('<div data-id="fake" id="real">', "id"), "real", "getAttr must match real whitespace-delimited id");
  assert.equal(getAttr('<section\n  id="faq">', "id"), "faq", "getAttr must match newline-delimited id");

  const sample = `
    <div data-id="ignored" aria-id="ignored-too">
      <section id="faq" data-id="faq">
        <details data-id="faq-free" id="faq-free"><p>Literal text id="not-an-attr"</p></details>
      </section>
      <script>const s = '<div id="script-id"></div>';</script>
    </div>
  `;
  assert.deepEqual(
    getAllElementIds(sample),
    ["faq", "faq-free"],
    "getAllElementIds must only extract whitespace-delimited element id attributes",
  );
});

function getShowcaseSection(html) {
  const match = html.match(
    /<section\b([^>]*\bclass="[^"]*\bshowcase\b[^"]*"[^>]*)>([\s\S]*?)<\/section>/i,
  );
  assert.ok(match, "Expected <section class='showcase'> in exported HTML");
  return {
    attrs: match[1],
    id: getAttr(`<section ${match[1]}>`, "id"),
    innerHtml: match[2],
  };
}

test("Slice 10: Unused static highlight/translate PNGs are removed from public/ and out/ and no redundant #highlights section exists", () => {
  const removedAssets = [
    "app-edit-highlight-light.png",
    "app-edit-highlight-dark.png",
    "app-translate-light.png",
    "app-translate-dark.png",
  ];

  for (const name of removedAssets) {
    for (const dir of [path.join(ROOT, "public"), OUT]) {
      assert.equal(
        fs.existsSync(path.join(dir, name)),
        false,
        `Unused static asset should be removed: ${path.join(dir, name)}`,
      );
    }
  }

  for (const locale of LOCALES) {
    const html = readOut(locale.file);
    assert.doesNotMatch(
      html,
      /\bclass="[^"]*\bfeature-showcase\b[^"]*"/i,
      `${locale.lang} must not render a redundant .feature-showcase section`,
    );
    assert.doesNotMatch(
      html,
      /\bid="highlights"/i,
      `${locale.lang} must not render a separate redundant #highlights section`,
    );
  }
});

test("Slice 11: Unified showcase integrates live interactive Edit Highlighting and Translation demos with localized copy, controls, and honest demo captions across all 4 locales", () => {
  const expectedByLocale = {
    en: {
      ariaLabel: "Tilde showcase",
      defaultTabId: "showcase-tab-reader-en",
      tabIds: [
        "showcase-tab-md-en",
        "showcase-tab-reader-en",
        "showcase-tab-edit-highlight",
        "showcase-tab-translate",
        "showcase-tab-yaml",
        "showcase-tab-txt-en",
        "showcase-tab-cjk",
      ],
      tabLabels: [
        "Markdown",
        "Reader",
        "Edit Highlighting",
        "Translation",
        "Config files",
        "Plain text",
        "Any language",
      ],
      replayLabel: "Replay edit",
      translateLabel: "Translate",
      editCaption: /Interactive web demo/i,
      translateCaption: /Interactive web demo/i,
    },
    ko: {
      ariaLabel: "Tilde 미리보기",
      defaultTabId: "showcase-tab-reader-ko",
      tabIds: [
        "showcase-tab-md-ko",
        "showcase-tab-reader-ko",
        "showcase-tab-edit-highlight",
        "showcase-tab-translate",
        "showcase-tab-yaml",
        "showcase-tab-txt-ko",
        "showcase-tab-cjk",
      ],
      tabLabels: [
        "Markdown",
        "Reader",
        "변경 하이라이트",
        "번역",
        "설정 파일",
        "일반 텍스트",
        "모든 언어",
      ],
      replayLabel: "변경 다시 보기",
      translateLabel: "번역",
      editCaption: /인터랙티브 웹 데모/,
      translateCaption: /인터랙티브 웹 데모/,
    },
    ja: {
      ariaLabel: "Tildeのプレビュー",
      defaultTabId: "showcase-tab-reader-ja",
      tabIds: [
        "showcase-tab-md-ja",
        "showcase-tab-reader-ja",
        "showcase-tab-edit-highlight",
        "showcase-tab-translate",
        "showcase-tab-yaml",
        "showcase-tab-txt-ja",
        "showcase-tab-cjk",
      ],
      tabLabels: [
        "Markdown",
        "Reader",
        "変更ハイライト",
        "翻訳",
        "設定ファイル",
        "プレーンテキスト",
        "あらゆる言語",
      ],
      replayLabel: "変更を再生",
      translateLabel: "翻訳",
      editCaption: /インタラクティブWebデモ/,
      translateCaption: /インタラクティブWebデモ/,
    },
    zh: {
      ariaLabel: "Tilde 展示",
      defaultTabId: "showcase-tab-reader-zh",
      tabIds: [
        "showcase-tab-md-zh",
        "showcase-tab-reader-zh",
        "showcase-tab-edit-highlight",
        "showcase-tab-translate",
        "showcase-tab-yaml",
        "showcase-tab-txt-zh",
        "showcase-tab-cjk",
      ],
      tabLabels: [
        "Markdown",
        "阅读模式",
        "变更高亮",
        "翻译",
        "配置文件",
        "纯文本",
        "任何语言",
      ],
      replayLabel: "重放变更",
      translateLabel: "翻译",
      editCaption: /交互式网页演示/,
      translateCaption: /交互式网页演示/,
    },
  };

  for (const locale of LOCALES) {
    const html = readOut(locale.file);
    const spec = expectedByLocale[locale.lang];
    const section = getShowcaseSection(html);
    assert.equal(section.id, "showcase", `${locale.lang} unified showcase must have id="showcase"`);

    const tablistMatch = section.innerHtml.match(/<div\b[^>]*role="tablist"[^>]*>/i);
    assert.ok(tablistMatch, `${locale.lang} showcase missing tablist`);
    assert.equal(getAttr(tablistMatch[0], "aria-label"), spec.ariaLabel, `${locale.lang} tablist aria-label mismatch`);

    const tabs = [...section.innerHtml.matchAll(/<button\b([^>]*role="tab"[^>]*)>([\s\S]*?)<\/button>/gi)].map(
      (m) => ({
        id: getAttr(`<button ${m[1]}>`, "id"),
        controls: getAttr(`<button ${m[1]}>`, "aria-controls"),
        selected: getAttr(`<button ${m[1]}>`, "aria-selected"),
        kind: getAttr(`<button ${m[1]}>`, "data-kind"),
        label: decodeHtml(m[2]),
      }),
    );
    assert.deepEqual(
      tabs.map((t) => t.id),
      spec.tabIds,
      `${locale.lang} unified showcase tab ids mismatch`,
    );
    assert.deepEqual(
      tabs.map((t) => t.label),
      spec.tabLabels,
      `${locale.lang} unified showcase tab labels mismatch`,
    );
    assert.deepEqual(
      tabs.map((t) => t.kind),
      ["image", "image", "demo", "demo", "image", "image", "image"],
      `${locale.lang} showcase tab kinds mismatch`,
    );
    assert.ok(
      tabs.every((t) => t.controls === "showcase-panel"),
      `${locale.lang} all showcase tabs must control showcase-panel`,
    );
    assert.deepEqual(
      tabs.map((t) => t.selected),
      spec.tabIds.map((id) => String(id === spec.defaultTabId)),
      `${locale.lang} default selected tab mismatch`,
    );

    // Live interactive demo windows are rendered cleanly in the showcase DOM.
    assert.match(
      section.innerHtml,
      /data-demo-kind="edit-highlight"/,
      `${locale.lang} missing edit-highlight live demo container`,
    );
    assert.match(
      section.innerHtml,
      /data-demo-kind="translate"/,
      `${locale.lang} missing translate live demo container`,
    );
    assert.ok(
      section.innerHtml.includes(spec.replayLabel),
      `${locale.lang} missing localized Replay control label (${spec.replayLabel})`,
    );
    assert.match(
      section.innerHtml,
      /class="demo-translate-btn"[^>]*aria-pressed="false"/,
      `${locale.lang} missing interactive translate toggle button`,
    );
    assert.ok(
      section.innerHtml.includes(spec.translateLabel),
      `${locale.lang} missing localized Translate control label (${spec.translateLabel})`,
    );

    // Honest live-demo captions (indices 2 and 3 correspond to edit-highlight & translate).
    const captions = [...section.innerHtml.matchAll(/<p\b[^>]*class="showcase-caption"[^>]*>([\s\S]*?)<\/p>/gi)].map(
      (m) => decodeHtml(m[1]),
    );
    assert.equal(captions.length, 7, `${locale.lang} expected 7 showcase captions`);
    assert.match(captions[2], spec.editCaption, `${locale.lang} edit-highlight caption must identify live web demo`);
    assert.match(captions[3], spec.translateCaption, `${locale.lang} translate caption must identify live web demo`);

    // Static screenshot tabs retain 5 light/dark <picture> pairs (no removed static PNGs).
    const sources = [...section.innerHtml.matchAll(/<source\b[^>]*>/gi)].map((m) => getAttr(m[0], "srcset"));
    assert.equal(sources.length, 5, `${locale.lang} expected 5 static screenshot <source> entries`);
    for (const src of sources) {
      assert.doesNotMatch(src ?? "", /edit-highlight|translate/, `${locale.lang} must not reference removed static PNGs`);
    }
  }
});
