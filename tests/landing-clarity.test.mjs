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

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.ok(buf.subarray(0, 8).equals(pngSig), `${filePath} is not a valid PNG`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function getFeatureShowcaseSection(html) {
  const match = html.match(
    /<section\b([^>]*\bclass="[^"]*\bfeature-showcase\b[^"]*"[^>]*)>([\s\S]*?)<\/section>/i,
  );
  assert.ok(match, "Expected <section class='feature-showcase'> in exported HTML");
  return {
    attrs: match[1],
    id: getAttr(`<section ${match[1]}>`, "id"),
    innerHtml: match[2],
  };
}

test("Slice 10: Feature showcase PNG assets exist in public/ and out/ at 1600x1120 for both light and dark themes", () => {
  const assets = [
    "app-edit-highlight-light.png",
    "app-edit-highlight-dark.png",
    "app-translate-light.png",
    "app-translate-dark.png",
  ];

  for (const name of assets) {
    for (const dir of [path.join(ROOT, "public"), OUT]) {
      const fullPath = path.join(dir, name);
      assert.ok(fs.existsSync(fullPath), `Missing showcase asset: ${fullPath}`);
      const dims = readPngDimensions(fullPath);
      assert.deepEqual(
        dims,
        { width: 1600, height: 1120 },
        `Expected 1600x1120 dimensions for ${fullPath}`,
      );
    }
  }
});

test("Slice 11: Feature showcase renders localized Edit Highlighting and Translation tabs, captions, alt text, and light/dark pictures across all 4 locales", () => {
  const expectedByLocale = {
    en: {
      heading: "Still just one window.",
      ariaLabel: "Tilde feature showcase",
      tabs: ["Edit Highlighting", "Translation"],
      captions: [
        "When another app updates an open file, Tilde reloads it and gently highlights the changed words before fading out.",
        "Translate a document in Reader mode with Apple's built-in macOS Translation (macOS 15+), keeping code and formatting intact.",
      ],
      activeAlt:
        "plan.md open in Tilde's editor, with externally changed words highlighted softly in yellow",
      translateAlt:
        "README.ja.md translated into English in Tilde's Reader mode, with inline code, bold text, blockquote, and code block preserved",
    },
    ko: {
      heading: "여전히, 창 하나 그대로.",
      ariaLabel: "Tilde 기능 미리보기",
      tabs: ["변경 하이라이트", "번역"],
      captions: [
        "다른 앱이 열어 둔 파일을 수정하면 Tilde가 바로 다시 불러와 바뀐 단어만 잠시 노랗게 표시해요.",
        "Reader 모드에서 macOS 기본 제공 Apple 번역(macOS 15+)으로 문서를 바로 번역해요. 코드와 서식은 그대로 유지돼요.",
      ],
      activeAlt:
        "Tilde 에디터에서 연 plan.md. 외부에서 바뀐 단어들이 노란 하이라이트로 표시되어 있어요",
      translateAlt:
        "Tilde Reader 모드에서 번역된 README.ja.md. 인라인 코드, 굵은 글씨, 인용문, 코드 블록 서식이 그대로 유지되어 있어요",
    },
    ja: {
      heading: "それでも、ウインドウひとつ。",
      ariaLabel: "Tildeの機能プレビュー",
      tabs: ["変更ハイライト", "翻訳"],
      captions: [
        "開いているファイルがほかのアプリで更新されると、自動で再読み込みし、変わった単語を淡い黄色でそっと示します。",
        "Readerモードのまま、macOS標準のApple翻訳（macOS 15+）で書類を翻訳します。コードや書式は崩れません。",
      ],
      activeAlt:
        "Tildeのエディタで開いたplan.md。外部で書き換わった単語が淡い黄色でハイライトされている",
      translateAlt:
        "TildeのReaderモードで翻訳表示したREADME.ja.md。インラインコードや太字、引用、コードブロックの書式が保たれている",
    },
    zh: {
      heading: "依然，只是一个窗口。",
      ariaLabel: "Tilde 功能展示",
      tabs: ["变更高亮", "翻译"],
      captions: [
        "其他应用修改了已打开的文件时，Tilde 会自动重新加载，并将变动的词语短暂以淡黄色标出。",
        "在阅读模式中直接调用 macOS 内置的 Apple 翻译（macOS 15+）翻译文稿，代码与排版保持原样。",
      ],
      activeAlt:
        "在 Tilde 编辑器中打开的 plan.md，外部修改过的词语以淡黄色高亮标出",
      translateAlt:
        "在 Tilde 阅读模式中翻译后的 README.ja.md，行内代码、粗体、引用与代码块格式均保持原样",
    },
  };

  for (const locale of LOCALES) {
    const html = readOut(locale.file);
    const spec = expectedByLocale[locale.lang];
    const section = getFeatureShowcaseSection(html);
    assert.equal(section.id, "highlights", `${locale.lang} feature showcase must have id="highlights"`);

    const headingMatch = section.innerHtml.match(/<h2\b[^>]*class="section-heading"[^>]*>([\s\S]*?)<\/h2>/i);
    assert.ok(headingMatch, `${locale.lang} feature showcase missing section heading`);
    assert.equal(decodeHtml(headingMatch[1]), spec.heading, `${locale.lang} feature showcase heading mismatch`);

    const tablistMatch = section.innerHtml.match(/<div\b[^>]*role="tablist"[^>]*>/i);
    assert.ok(tablistMatch, `${locale.lang} feature showcase missing tablist`);
    assert.equal(getAttr(tablistMatch[0], "aria-label"), spec.ariaLabel, `${locale.lang} tablist aria-label mismatch`);

    const tabs = [...section.innerHtml.matchAll(/<button\b([^>]*role="tab"[^>]*)>([\s\S]*?)<\/button>/gi)].map(
      (m) => ({
        id: getAttr(`<button ${m[1]}>`, "id"),
        controls: getAttr(`<button ${m[1]}>`, "aria-controls"),
        selected: getAttr(`<button ${m[1]}>`, "aria-selected"),
        label: decodeHtml(m[2]),
      }),
    );
    assert.deepEqual(
      tabs.map((t) => t.id),
      ["feature-showcase-tab-edit-highlight", "feature-showcase-tab-translate"],
      `${locale.lang} feature showcase tab ids mismatch`,
    );
    assert.deepEqual(
      tabs.map((t) => t.label),
      spec.tabs,
      `${locale.lang} feature showcase tab labels mismatch`,
    );
    assert.deepEqual(
      tabs.map((t) => t.controls),
      ["feature-showcase-panel", "feature-showcase-panel"],
      `${locale.lang} feature showcase tabs must control feature-showcase-panel`,
    );
    assert.deepEqual(
      tabs.map((t) => t.selected),
      ["true", "false"],
      `${locale.lang} edit-highlight tab must be selected by default`,
    );

    const sources = [...section.innerHtml.matchAll(/<source\b[^>]*>/gi)].map((m) => ({
      srcSet: getAttr(m[0], "srcset"),
      media: getAttr(m[0], "media"),
    }));
    assert.deepEqual(
      sources,
      [
        { srcSet: "/app-edit-highlight-dark.png", media: "(prefers-color-scheme: dark)" },
        { srcSet: "/app-translate-dark.png", media: "(prefers-color-scheme: dark)" },
      ],
      `${locale.lang} feature showcase dark <source> entries mismatch`,
    );

    const imgs = [...section.innerHtml.matchAll(/<img\b[^>]*>/gi)].map((m) => ({
      src: getAttr(m[0], "src"),
      alt: getAttr(m[0], "alt"),
      width: getAttr(m[0], "width"),
      height: getAttr(m[0], "height"),
    }));
    assert.deepEqual(
      imgs,
      [
        { src: "/app-edit-highlight-light.png", alt: spec.activeAlt, width: "1600", height: "1120" },
        { src: "/app-translate-light.png", alt: "", width: "1600", height: "1120" },
      ],
      `${locale.lang} feature showcase light <img> entries mismatch`,
    );

    assert.ok(
      html.includes(spec.translateAlt),
      `${locale.lang} exported page payload must include localized translation alt text`,
    );

    const captions = [...section.innerHtml.matchAll(/<p\b[^>]*class="showcase-caption"[^>]*>([\s\S]*?)<\/p>/gi)].map(
      (m) => decodeHtml(m[1]),
    );
    assert.deepEqual(captions, spec.captions, `${locale.lang} feature showcase captions mismatch`);
  }
});
