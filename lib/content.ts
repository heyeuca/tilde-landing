export const GITHUB_URL = "https://github.com/heyeuca/Tilde";
// Stable "latest release" asset. The Tilde release workflow attaches the DMG
// twice: versioned (Tilde-vX.Y.Z.dmg, used by the Homebrew cask) and as a
// fixed-name copy so this link never has to change.
export const DOWNLOAD_URL =
  "https://github.com/heyeuca/Tilde/releases/latest/download/Tilde.dmg";
export const RELEASES_URL = "https://github.com/heyeuca/Tilde/releases";
// The Mac App Store listing. If this is ever blanked, the hero falls back to
// the "coming soon" note and the JSON-LD and llms.txt drop the link on their
// own, but the install answer in each locale's faq names the App Store in
// prose and has to be edited by hand.
export const APP_STORE_URL = "https://apps.apple.com/app/id6808973955";
export const BREW_COMMAND = "brew install heyeuca/tap/tilde";
export const LICENSE_URL = "https://github.com/heyeuca/Tilde/blob/main/LICENSE";

export const SITE_URL = "https://tilde.euca.co";
// Publisher identity for structured data.
export const PUBLISHER = { name: "euca", url: "https://github.com/heyeuca" };

export type Lang = "en" | "ko" | "ja" | "zh";

export const FAQ_IDS = [
  "faq-what-is-tilde",
  "faq-free",
  "faq-macos-versions",
  "faq-install",
  "faq-supported-files",
  "faq-markdown-preview",
  "faq-privacy-network",
  "faq-ide",
] as const;

export type FaqId = (typeof FAQ_IDS)[number];

// Visual feature showcase entries shared across all locales. Adding a new
// entry here (such as Mermaid rendering) and matching localized copy in each
// locale's featureShowcase.items adds a tab without changing layout markup.
export const FEATURE_SHOWCASE_ITEMS = [
  {
    id: "edit-highlight",
    lightSrc: "/app-edit-highlight-light.png",
    darkSrc: "/app-edit-highlight-dark.png",
  },
  {
    id: "translate",
    lightSrc: "/app-translate-light.png",
    darkSrc: "/app-translate-dark.png",
  },
] as const;

export type FeatureShowcaseId = (typeof FEATURE_SHOWCASE_ITEMS)[number]["id"];

// Home path for each locale (trailingSlash-consistent).
export const LANG_HOME: Record<Lang, string> = {
  en: "/",
  ko: "/ko/",
  ja: "/ja/",
  zh: "/zh/",
};

export interface Content {
  /** One plain sentence saying what Tilde is, for structured data and
   *  llms.txt. Descriptive rather than brand copy, unlike hero.subtitle. */
  summary: string;
  nav: {
    github: string;
    otherLangs: { label: string; href: string; hreflang: Lang }[];
  };
  hero: {
    title: string;
    subtitle: string;
    download: string;
    appStore: string;
    fineprint: string;
    appStoreNote: string;
    copy: string;
    copied: string;
  };
  showcase: {
    ariaLabel: string;
    defaultId: string;
    items: { id: string; label: string; alt: string }[];
  };
  features: {
    heading: string;
    items: { title: string; body: string }[];
    /** Small-print line under the grid for the table-stakes features. */
    also: string;
  };
  featureShowcase: {
    heading: string;
    ariaLabel: string;
    defaultId: FeatureShowcaseId;
    items: Record<
      FeatureShowcaseId,
      {
        label: string;
        caption: string;
        alt: string;
      }
    >;
  };
  nonGoals: {
    heading: string;
    list: string[];
    closing: string;
  };
  privacy: {
    heading: string;
    items: string[];
    closing: string;
  };
  /** Rendered on the page and emitted as FAQPage JSON-LD from the same
   *  strings, so the two can't drift. Keep answers to what the app's README
   *  and privacy policy say. */
  faq: {
    heading: string;
    items: { id: FaqId; q: string; a: string }[];
  };
  outro: {
    line: string;
    download: string;
  };
  footer: {
    license: string;
    licenseName: string;
    licenseSuffix: string;
    github: string;
  };
}

export const content: Record<Lang, Content> = {
  en: {
    nav: {
      github: "GitHub",
      otherLangs: [
        { label: "한국어", href: "/ko/", hreflang: "ko" },
        { label: "日本語", href: "/ja/", hreflang: "ja" },
        { label: "中文", href: "/zh/", hreflang: "zh" },
      ],
    },
    summary:
      "Tilde is a free, open-source text editor for macOS, made for opening one plain-text or Markdown file, reading it, changing a line, and closing it.",
    hero: {
      title: "A tiny, beautiful text editor for macOS.",
      subtitle:
        "Open the file. Read it. Maybe change a line. Close it. No projects, no plugins, no sidebars. The editor disappears, and the content is all that's left.",
      download: "Download .dmg",
      appStore: "Get on the App Store",
      fineprint: "Free & open source · MIT License · macOS 14+",
      appStoreNote: "Coming soon to the App Store",
      copy: "Copy",
      copied: "Copied",
    },
    showcase: {
      ariaLabel: "Tilde screenshots",
      defaultId: "reader-en",
      items: [
        {
          id: "md-en",
          label: "Markdown",
          alt: "A Markdown note in Tilde's editor — headings, blockquote, link, list, divider, pipe table and code fence, with every marker visible but dimmed",
        },
        {
          id: "reader-en",
          label: "Reader",
          alt: "The same note in Reader mode, rendered read-only: quote bar, live link, divider, real table and code block — one keystroke from the editor",
        },
        {
          id: "yaml",
          label: "Config files",
          alt: "config.yaml open in Tilde: keys are gently tinted, everything else stays plain, in SF Mono",
        },
        {
          id: "txt-en",
          label: "Plain text",
          alt: "Emily Dickinson's poem Hope is the thing with feathers, open as plain text in Tilde — SF Mono, full window width",
        },
        {
          id: "cjk",
          label: "Any language",
          alt: "A note mixing Japanese, Korean, and Chinese verse in one Tilde window — any Unicode text renders naturally",
        },
      ],
    },
    features: {
      heading: "Nothing more than you need.",
      items: [
        {
          title: "Markdown, done lightly",
          body: "Headings render larger, bold renders bold, while the syntax stays visible. Tilde doesn't hide Markdown; it makes Markdown easier to read.",
        },
        {
          title: "Reader mode",
          body: "One keystroke, ⌘⇧R, renders the whole document, tables and highlighted code blocks included, read-only. Toggle it from the title bar, like Safari's Reader.",
        },
        {
          title: "Any plain text",
          body: ".txt and .md first, but .json, .yaml, .toml, .xml, .csv, .log, .env and most UTF-based text files open too, all as plain text.",
        },
        {
          title: "Quiet highlighting",
          body: "In .json, .yaml, and .toml, keys get a gentle tint. Everything else is left exactly alone.",
        },
        {
          title: "One file, one window",
          body: "A true document-based Mac app: Open With, Autosave, Versions, Recent Documents, window tabs. All standard, none reinvented.",
        },
        {
          title: "Focused and quiet",
          body: "Built to focus on a single file, without workspace indexing, sync services, or automatic update polling.",
        },
      ],
      also:
        "Also: undo, Find & Replace, spell check, drag-and-drop, word wrap, optional line numbers, and light or dark along with the system.",
    },
    featureShowcase: {
      heading: "Still just one window.",
      ariaLabel: "Tilde feature showcase",
      defaultId: "edit-highlight",
      items: {
        "edit-highlight": {
          label: "Edit Highlighting",
          caption:
            "When another app updates an open file, Tilde reloads it and gently highlights the changed words before fading out.",
          alt: "plan.md open in Tilde's editor, with externally changed words highlighted softly in yellow",
        },
        translate: {
          label: "Translation",
          caption:
            "Translate a document in Reader mode with Apple's built-in macOS Translation (macOS 15+), keeping code and formatting intact.",
          alt: "README.ja.md translated into English in Tilde's Reader mode, with inline code, bold text, blockquote, and code block preserved",
        },
      },
    },
    nonGoals: {
      heading: "What Tilde won't do.",
      list: [
        "No terminal.",
        "No Git.",
        "No plugins.",
        "No project explorer.",
        "No note database.",
        "No sync.",
        "No accounts.",
        "No AI.",
      ],
      closing:
        "Tilde isn't a smaller IDE. If you need those things, Tilde is intentionally the wrong tool.",
    },
    privacy: {
      heading: "Your text stays yours.",
      items: [
        "No server uploads",
        "No account or sign-in",
        "No cloud storage",
        "No analytics",
      ],
      closing: "Every document is processed locally, on your Mac.",
    },
    faq: {
      heading: "Questions, answered.",
      items: [
        {
          id: "faq-what-is-tilde",
          q: "What is Tilde?",
          a: "Tilde is a free, open-source text editor for macOS. It is made for opening one plain-text or Markdown file, reading it, changing a line, and closing it. It has no projects, plugins, or sidebars.",
        },
        {
          id: "faq-free",
          q: "Is Tilde free?",
          a: "Yes. Tilde is free and open source under the MIT License, and the source code is on GitHub.",
        },
        {
          id: "faq-macos-versions",
          q: "Which versions of macOS does Tilde support?",
          a: "Tilde runs on macOS 14 or later. Translating a document in Reader mode needs macOS 15 or later.",
        },
        {
          id: "faq-install",
          q: "How do I install Tilde?",
          a: "There are three ways: download the .dmg from GitHub, run brew install heyeuca/tap/tilde with Homebrew, or get it from the Mac App Store.",
        },
        {
          id: "faq-supported-files",
          q: "Which files can Tilde open?",
          a: "Tilde is built for .txt and .md first. It also opens most UTF-based text files, such as .json, .yaml, .toml, .xml, .csv, .log, and .env, including files with no extension like Dockerfile. All of them open as plain text.",
        },
        {
          id: "faq-markdown-preview",
          q: "Can Tilde preview Markdown?",
          a: "Yes, in two ways. In the editor, headings and bold text are styled while the Markdown syntax stays visible. Reader mode (⌘⇧R) renders the whole document read-only, including tables and highlighted code blocks.",
        },
        {
          id: "faq-privacy-network",
          q: "Does Tilde collect data or connect to the internet?",
          a: "Tilde has no accounts, no analytics, and no cloud storage, and document processing stays local on your Mac. User-triggered actions can still involve downloads or network access—for example, choosing to translate a document in Reader mode uses Apple's built-in macOS Translation, which may require macOS to download language models, and choosing Check for Updates in the direct-download (GitHub) or Homebrew version checks GitHub for a new release.",
        },
        {
          id: "faq-ide",
          q: "Can Tilde replace an IDE?",
          a: "No, and it isn't meant to. Tilde has no terminal, Git, plugins, project explorer, or AI features. It is for quickly reading or lightly editing a single file, not for working across a project.",
        },
      ],
    },
    outro: {
      line: "Just open the file.",
      download: "Download .dmg",
    },
    footer: {
      license: "Tilde is free, open-source software released under the",
      licenseName: "MIT License",
      licenseSuffix: ".",
      github: "GitHub",
    },
  },
  ko: {
    nav: {
      github: "GitHub",
      otherLangs: [
        { label: "English", href: "/", hreflang: "en" },
        { label: "日本語", href: "/ja/", hreflang: "ja" },
        { label: "中文", href: "/zh/", hreflang: "zh" },
      ],
    },
    summary:
      "Tilde는 macOS용 무료 오픈소스 텍스트 에디터로, 일반 텍스트나 Markdown 파일 하나를 열어 읽고 한 줄 고친 뒤 닫는 용도로 만들었어요.",
    hero: {
      title: "작고 아름다운 macOS 텍스트 에디터.",
      subtitle:
        "파일을 열어 읽고, 필요하면 한 줄 고친 뒤 닫아요. 프로젝트도, 플러그인도, 사이드바도 없어요. 에디터는 드러나지 않고, 글만 남도록요.",
      download: ".dmg 다운로드",
      appStore: "App Store에서 받기",
      fineprint: "무료 오픈소스 · MIT License · macOS 14+",
      appStoreNote: "App Store 출시 예정",
      copy: "복사",
      copied: "복사됨",
    },
    showcase: {
      ariaLabel: "Tilde 스크린샷",
      defaultId: "reader-ko",
      items: [
        {
          id: "md-ko",
          label: "Markdown",
          alt: "Tilde 에디터로 연 Markdown 메모. 제목, 인용문, 링크, 목록, 구분선, 표, 코드 블록까지 모든 기호가 흐리게 그대로 보여요",
        },
        {
          id: "reader-ko",
          label: "Reader",
          alt: "같은 메모를 Reader 모드로 본 모습. 인용 막대, 링크, 구분선, 표와 코드 블록이 읽기 전용으로 렌더링되고, 에디터에서 단축키 하나로 전환돼요",
        },
        {
          id: "yaml",
          label: "설정 파일",
          alt: "Tilde에서 연 config.yaml. 키에만 살짝 색이 들어가고 나머지는 SF Mono 글꼴 그대로예요",
        },
        {
          id: "txt-ko",
          label: "일반 텍스트",
          alt: "윤동주의 시 「서시」를 일반 텍스트로 연 Tilde 창",
        },
        {
          id: "cjk",
          label: "모든 언어",
          alt: "일본어·한국어·중국어 시가 한 창에 담긴 메모. 어떤 유니코드 텍스트든 자연스럽게 열려요",
        },
      ],
    },
    features: {
      heading: "딱 필요한 만큼만.",
      items: [
        {
          title: "Markdown, 가볍게",
          body: "제목은 크게, 굵은 글씨는 굵게 보여 주면서도 문법 기호는 그대로 남겨 둬요. Markdown을 숨기지 않고, 더 읽기 쉽게 만들 뿐이에요.",
        },
        {
          title: "Reader 모드",
          body: "⌘⇧R 한 번이면 문서 전체가 표와 하이라이트된 코드 블록까지 읽기 전용으로 렌더링돼요. Safari의 읽기 도우미처럼 제목 막대에서 켜고 끌 수 있어요.",
        },
        {
          title: "일반 텍스트라면 무엇이든",
          body: ".txt와 .md는 물론 .json, .yaml, .toml, .xml, .csv, .log, .env 등 대부분의 UTF 기반 텍스트 파일을 열 수 있어요. 모두 일반 텍스트 그대로 보여 줘요.",
        },
        {
          title: "조용한 하이라이팅",
          body: ".json·.yaml·.toml에서는 키에만 살짝 색을 입혀요. 나머지는 손대지 않아요.",
        },
        {
          title: "파일 하나, 창 하나",
          body: "macOS 문서 기반 앱의 정석을 따라요. 다음으로 열기, 자동 저장, 버전, 최근 사용 항목, 창 탭까지 모두 macOS 표준 기능 그대로예요.",
        },
        {
          title: "가볍고 조용하게",
          body: "한 번에 파일 하나에 집중하도록 만들었어요. 워크스페이스 인덱싱이나 동기화 서비스, 자동 업데이트 폴링 없이 조용히 동작해요.",
        },
      ],
      also:
        "그 밖에도: 실행 취소, 찾기 및 바꾸기, 맞춤법 검사, 드래그 앤 드롭, 자동 줄 바꿈, 켜고 끌 수 있는 줄 번호, 시스템 설정을 따르는 라이트·다크 모드.",
    },
    featureShowcase: {
      heading: "여전히, 창 하나 그대로.",
      ariaLabel: "Tilde 기능 미리보기",
      defaultId: "edit-highlight",
      items: {
        "edit-highlight": {
          label: "변경 하이라이트",
          caption:
            "다른 앱이 열어 둔 파일을 수정하면 Tilde가 바로 다시 불러와 바뀐 단어만 잠시 노랗게 표시해요.",
          alt: "Tilde 에디터에서 연 plan.md. 외부에서 바뀐 단어들이 노란 하이라이트로 표시되어 있어요",
        },
        translate: {
          label: "번역",
          caption:
            "Reader 모드에서 macOS 기본 제공 Apple 번역(macOS 15+)으로 문서를 바로 번역해요. 코드와 서식은 그대로 유지돼요.",
          alt: "Tilde Reader 모드에서 번역된 README.ja.md. 인라인 코드, 굵은 글씨, 인용문, 코드 블록 서식이 그대로 유지되어 있어요",
        },
      },
    },
    nonGoals: {
      heading: "Tilde가 하지 않는 것.",
      list: [
        "터미널 없음.",
        "Git 없음.",
        "플러그인 없음.",
        "프로젝트 탐색기 없음.",
        "노트 데이터베이스 없음.",
        "동기화 없음.",
        "계정 없음.",
        "AI 없음.",
      ],
      closing:
        "Tilde는 IDE의 축소판이 아니에요. 그런 기능이 필요하다면 Tilde는 맞지 않는 도구이고, 일부러 그렇게 만들었어요.",
    },
    privacy: {
      heading: "내 텍스트는 오롯이 내 것.",
      items: [
        "서버 업로드 없음",
        "계정 및 로그인 없음",
        "클라우드 저장소 없음",
        "사용 통계 수집 없음",
      ],
      closing: "모든 문서는 이 Mac 안에서만 처리돼요.",
    },
    faq: {
      heading: "자주 묻는 질문.",
      items: [
        {
          id: "faq-what-is-tilde",
          q: "Tilde는 어떤 앱인가요?",
          a: "Tilde는 macOS용 무료 오픈소스 텍스트 에디터예요. 일반 텍스트나 Markdown 파일 하나를 열어 읽고, 한 줄 고친 뒤 닫는 용도로 만들었어요. 프로젝트도, 플러그인도, 사이드바도 없어요.",
        },
        {
          id: "faq-free",
          q: "Tilde는 무료인가요?",
          a: "네. Tilde는 MIT License로 배포되는 무료 오픈소스 소프트웨어이고, 소스 코드는 GitHub에 공개되어 있어요.",
        },
        {
          id: "faq-macos-versions",
          q: "어떤 macOS 버전에서 쓸 수 있나요?",
          a: "macOS 14 이상에서 실행돼요. Reader 모드에서 문서를 번역하는 기능은 macOS 15 이상이 필요해요.",
        },
        {
          id: "faq-install",
          q: "Tilde는 어떻게 설치하나요?",
          a: "세 가지 방법이 있어요. GitHub에서 .dmg를 내려받거나, Homebrew로 brew install heyeuca/tap/tilde를 실행하거나, Mac App Store에서 받을 수 있어요.",
        },
        {
          id: "faq-supported-files",
          q: "어떤 파일을 열 수 있나요?",
          a: ".txt와 .md가 기본이에요. 그 밖에 .json, .yaml, .toml, .xml, .csv, .log, .env 등 대부분의 UTF 기반 텍스트 파일과 Dockerfile처럼 확장자가 없는 파일도 열 수 있어요. 모두 일반 텍스트 그대로 열려요.",
        },
        {
          id: "faq-markdown-preview",
          q: "Markdown 미리보기가 되나요?",
          a: "네, 두 가지 방식으로요. 에디터에서는 문법 기호를 그대로 둔 채 제목과 굵은 글씨에 스타일을 입혀요. Reader 모드(⌘⇧R)에서는 표와 하이라이트된 코드 블록까지 문서 전체가 읽기 전용으로 렌더링돼요.",
        },
        {
          id: "faq-privacy-network",
          q: "Tilde가 데이터를 수집하거나 인터넷에 연결하나요?",
          a: "Tilde에는 계정도, 사용 통계 수집도, 클라우드 저장소도 없고, 문서 처리는 사용자의 Mac 안에서 로컬로 이루어져요. 다만 사용자가 직접 선택한 동작에서는 다운로드나 네트워크 연결이 필요할 수 있어요. 예를 들어 Reader 모드에서 문서 번역을 선택하면 macOS 기본 제공 Apple 번역을 사용하며 macOS 언어 모델 다운로드가 필요할 수 있고, 직접 다운로드(GitHub)·Homebrew 버전에서 ‘업데이트 확인’을 직접 선택하면 GitHub에서 새 버전을 확인해요.",
        },
        {
          id: "faq-ide",
          q: "Tilde로 IDE를 대체할 수 있나요?",
          a: "아니요, 그런 용도로 만든 앱이 아니에요. Tilde에는 터미널, Git, 플러그인, 프로젝트 탐색기, AI 기능이 없어요. 프로젝트 전체를 다루는 작업이 아니라, 파일 하나를 빠르게 읽거나 가볍게 고칠 때 쓰는 도구예요.",
        },
      ],
    },
    outro: {
      line: "그냥, 파일을 여세요.",
      download: ".dmg 다운로드",
    },
    footer: {
      license: "Tilde는",
      licenseName: "MIT License",
      licenseSuffix: "로 배포되는 무료 오픈소스 소프트웨어예요.",
      github: "GitHub",
    },
  },
  ja: {
    nav: {
      github: "GitHub",
      otherLangs: [
        { label: "English", href: "/", hreflang: "en" },
        { label: "한국어", href: "/ko/", hreflang: "ko" },
        { label: "中文", href: "/zh/", hreflang: "zh" },
      ],
    },
    summary:
      "Tildeは、macOS用の無料でオープンソースのテキストエディタです。プレーンテキストやMarkdownのファイルをひとつ開いて読み、一行直して閉じるために作られています。",
    hero: {
      // U+200B marks where the headline may wrap (see .hero h1:lang(ja)).
      title: "小さくて美しい、\u200BmacOSの\u200Bテキストエディタ。",
      subtitle:
        "ファイルを開く。読む。必要なら一行だけ直して、閉じる。プロジェクトも、プラグインも、サイドバーもない。エディタは前に出ず、文章だけが残るように。",
      download: ".dmgをダウンロード",
      appStore: "App Storeで入手",
      fineprint: "無料のオープンソース · MIT License · macOS 14+",
      appStoreNote: "App Storeにも近日登場",
      copy: "コピー",
      copied: "コピーしました",
    },
    showcase: {
      ariaLabel: "Tildeのスクリーンショット",
      defaultId: "reader-ja",
      items: [
        {
          id: "md-ja",
          label: "Markdown",
          alt: "Tildeのエディタで開いたMarkdownノート。見出し、引用、リンク、リスト、区切り線、表、コードブロックの記号もすべて薄く表示されている",
        },
        {
          id: "reader-ja",
          label: "Reader",
          alt: "同じノートをReaderモードで表示したところ。引用バー、リンク、区切り線、表、コードブロックが読み取り専用できちんと描画される。エディタからショートカットひとつで切り替え",
        },
        {
          id: "yaml",
          label: "設定ファイル",
          alt: "Tildeで開いたconfig.yaml。キーにだけそっと色がつき、ほかはSF Monoのプレーンな表示のまま",
        },
        {
          id: "txt-ja",
          label: "プレーンテキスト",
          alt: "石川啄木『一握の砂』をプレーンテキストで開いたTildeのウインドウ",
        },
        {
          id: "cjk",
          label: "あらゆる言語",
          alt: "中国語・日本語・韓国語の詩がひとつのウインドウに並ぶノート。どんなUnicodeテキストもそのまま開ける",
        },
      ],
    },
    features: {
      heading: "必要なぶんだけ。",
      items: [
        {
          title: "Markdown、ひかえめに",
          body: "見出しは大きく、太字は太く表示しつつ、記法の記号はそのまま残します。TildeはMarkdownを隠さず、読みやすくするだけです。",
        },
        {
          title: "Readerモード",
          body: "⌘⇧R ひとつで、表もハイライトされたコードブロックも含めて書類全体を読み取り専用で表示します。Safariのリーダーのように、タイトルバーから切り替えられます。",
        },
        {
          title: "プレーンテキストなら何でも",
          body: ".txtと.mdはもちろん、.json、.yaml、.toml、.xml、.csv、.log、.envなど、ほとんどのUTFテキストファイルが開けます。どれもプレーンテキストのまま表示します。",
        },
        {
          title: "静かなハイライト",
          body: ".json・.yaml・.tomlでは、キーにだけそっと色がつきます。ほかには何もしません。",
        },
        {
          title: "ファイルひとつ、ウインドウひとつ",
          body: "Macの書類ベースアプリの作法どおりに作っています。「このアプリケーションで開く」、自動保存、バージョン、最近使った項目、ウインドウタブ。すべてmacOS標準のままで、車輪の再発明はしていません。",
        },
        {
          title: "軽やかで、静かに",
          body: "一度にひとつのファイルに向き合うために作られています。ワークスペースのインデックス作成や同期サービス、自動アップデートのポーリングはありません。",
        },
      ],
      also:
        "そのほか：取り消し、検索と置換、スペルチェック、ドラッグ＆ドロップ、行の折り返し、表示を切り替えられる行番号、システムに連動するライト／ダークモード。",
    },
    featureShowcase: {
      heading: "それでも、ウインドウひとつ。",
      ariaLabel: "Tildeの機能プレビュー",
      defaultId: "edit-highlight",
      items: {
        "edit-highlight": {
          label: "変更ハイライト",
          caption:
            "開いているファイルがほかのアプリで更新されると、自動で再読み込みし、変わった単語を淡い黄色でそっと示します。",
          alt: "Tildeのエディタで開いたplan.md。外部で書き換わった単語が淡い黄色でハイライトされている",
        },
        translate: {
          label: "翻訳",
          caption:
            "Readerモードのまま、macOS標準のApple翻訳（macOS 15+）で書類を翻訳します。コードや書式は崩れません。",
          alt: "TildeのReaderモードで翻訳表示したREADME.ja.md。インラインコードや太字、引用、コードブロックの書式が保たれている",
        },
      },
    },
    nonGoals: {
      heading: "Tildeがしないこと。",
      list: [
        "ターミナルなし。",
        "Gitなし。",
        "プラグインなし。",
        "プロジェクトエクスプローラなし。",
        "ノートデータベースなし。",
        "同期なし。",
        "アカウントなし。",
        "AIなし。",
      ],
      closing:
        "TildeはIDEの縮小版ではありません。そうした機能が必要なら、Tildeは向いていません。あえて、そう作っています。",
    },
    privacy: {
      heading: "あなたのテキストは、あなたのもの。",
      items: [
        "サーバーへのアップロードなし",
        "アカウント・サインインなし",
        "クラウドストレージなし",
        "利用状況の収集なし",
      ],
      closing: "すべての書類は、お使いのMacの中だけで処理されます。",
    },
    faq: {
      heading: "よくある質問。",
      items: [
        {
          id: "faq-what-is-tilde",
          q: "Tildeとは何ですか？",
          a: "Tildeは、macOS用の無料でオープンソースのテキストエディタです。プレーンテキストやMarkdownのファイルをひとつ開いて読み、一行直して閉じるために作られています。プロジェクトも、プラグインも、サイドバーもありません。",
        },
        {
          id: "faq-free",
          q: "Tildeは無料ですか？",
          a: "はい。TildeはMIT Licenseのもとで公開されている無料のオープンソースソフトウェアで、ソースコードはGitHubで公開しています。",
        },
        {
          id: "faq-macos-versions",
          q: "どのバージョンのmacOSで使えますか？",
          a: "macOS 14以降で動作します。Readerモードで書類を翻訳する機能には、macOS 15以降が必要です。",
        },
        {
          id: "faq-install",
          q: "Tildeはどうやってインストールしますか？",
          a: "方法は3つあります。GitHubから.dmgをダウンロードするか、Homebrewで brew install heyeuca/tap/tilde を実行するか、Mac App Storeから入手できます。",
        },
        {
          id: "faq-supported-files",
          q: "どんなファイルを開けますか？",
          a: ".txtと.mdが基本です。そのほか、.json、.yaml、.toml、.xml、.csv、.log、.envなど、ほとんどのUTFテキストファイルや、Dockerfileのように拡張子のないファイルも開けます。どれもプレーンテキストのまま開きます。",
        },
        {
          id: "faq-markdown-preview",
          q: "Markdownのプレビューはできますか？",
          a: "はい、2つの方法があります。エディタでは、記法の記号を残したまま、見出しや太字にスタイルをつけます。Readerモード（⌘⇧R）では、表やハイライトされたコードブロックも含めて、書類全体を読み取り専用で表示します。",
        },
        {
          id: "faq-privacy-network",
          q: "Tildeはデータを収集したり、インターネットに接続したりしますか？",
          a: "Tildeにはアカウントも、利用状況の収集も、クラウドストレージもなく、書類の処理はお使いのMac上でローカルに行われます。ただし、ユーザーの操作をきっかけに通信やダウンロードが発生する場合はあります。例えば、Readerモードで書類の翻訳を選ぶとmacOS標準のApple翻訳が使われ、macOSによる言語モデルのダウンロードが必要になる場合があります。また、直接ダウンロード版（GitHub）やHomebrew版で「アップデートを確認」を自分で選んだときに、GitHubで新しいリリースを確認します。",
        },
        {
          id: "faq-ide",
          q: "TildeはIDEの代わりになりますか？",
          a: "いいえ、そのためのアプリではありません。Tildeには、ターミナルも、Gitも、プラグインも、プロジェクトエクスプローラも、AI機能もありません。プロジェクト全体を扱うためではなく、ひとつのファイルをさっと読んだり、少しだけ直したりするための道具です。",
        },
      ],
    },
    outro: {
      line: "ファイルを開く、それだけ。",
      download: ".dmgをダウンロード",
    },
    footer: {
      license: "Tildeは",
      licenseName: "MIT License",
      licenseSuffix: "のもとで公開される、無料のオープンソースソフトウェアです。",
      github: "GitHub",
    },
  },
  zh: {
    nav: {
      github: "GitHub",
      otherLangs: [
        { label: "English", href: "/", hreflang: "en" },
        { label: "한국어", href: "/ko/", hreflang: "ko" },
        { label: "日本語", href: "/ja/", hreflang: "ja" },
      ],
    },
    summary:
      "Tilde 是一款免费开源的 macOS 文本编辑器，专为打开单个纯文本或 Markdown 文件、读一读、改一行、然后关掉而设计。",
    hero: {
      title: "一款小而美的 macOS 文本编辑器。",
      subtitle:
        "打开文件。读一读。需要的话改一行，然后关掉。没有项目，没有插件，没有边栏。编辑器退到幕后，只留下文字。",
      download: "下载 .dmg",
      appStore: "在 App Store 获取",
      fineprint: "免费开源 · MIT License · macOS 14+",
      appStoreNote: "即将登陆 App Store",
      copy: "复制",
      copied: "已复制",
    },
    showcase: {
      ariaLabel: "Tilde 截图",
      defaultId: "reader-zh",
      items: [
        {
          id: "md-zh",
          label: "Markdown",
          alt: "在 Tilde 编辑器中打开的 Markdown 笔记——标题、引用、链接、列表、分隔线、表格与代码块的标记淡淡可见",
        },
        {
          id: "reader-zh",
          label: "阅读模式",
          alt: "同一篇笔记的阅读模式：引用线、链接、分隔线、表格与代码块都完整渲染为只读，按一个快捷键即可与编辑器切换",
        },
        {
          id: "yaml",
          label: "配置文件",
          alt: "在 Tilde 中打开的 config.yaml——只有键带上淡淡的颜色，其余保持原样，字体为 SF Mono",
        },
        {
          id: "txt-zh",
          label: "纯文本",
          alt: "在 Tilde 中以纯文本打开的陶渊明《饮酒·其五》",
        },
        {
          id: "cjk",
          label: "任何语言",
          alt: "中日韩三种文字的诗句同在一个窗口——任何 Unicode 文本都能原样打开",
        },
      ],
    },
    features: {
      heading: "刚刚好，不多一分。",
      items: [
        {
          title: "Markdown，点到为止",
          body: "标题更大，粗体更粗——语法标记原样可见。Tilde 不隐藏 Markdown，只让它更易读。",
        },
        {
          title: "阅读模式",
          body: "按下 ⌘⇧R，整篇文稿连同表格和高亮代码块都会渲染为只读视图。像 Safari 的阅读器一样，从标题栏切换。",
        },
        {
          title: "任何纯文本",
          body: "以 .txt 和 .md 为主，.json、.yaml、.toml、.xml、.csv、.log、.env 等大多数 UTF 文本文件也都能打开——一律以纯文本呈现。",
        },
        {
          title: "安静的高亮",
          body: "在 .json、.yaml、.toml 中，只有键带上淡淡的颜色。其余一概不动。",
        },
        {
          title: "一个文件，一个窗口",
          body: "遵循 Mac 文稿型应用的规范：打开方式、自动存储、版本、最近使用的文稿、窗口标签页，全部沿用系统标准，不重复造轮子。",
        },
        {
          title: "专注，且安静",
          body: "专为一次专注处理单个文件而设计，没有工作区索引、同步服务，也没有自动更新轮询。",
        },
      ],
      also:
        "此外：撤销、查找与替换、拼写检查、拖放、自动换行、可开关的行号，以及跟随系统切换的浅色/深色外观。",
    },
    featureShowcase: {
      heading: "依然，只是一个窗口。",
      ariaLabel: "Tilde 功能展示",
      defaultId: "edit-highlight",
      items: {
        "edit-highlight": {
          label: "变更高亮",
          caption:
            "其他应用修改了已打开的文件时，Tilde 会自动重新加载，并将变动的词语短暂以淡黄色标出。",
          alt: "在 Tilde 编辑器中打开的 plan.md，外部修改过的词语以淡黄色高亮标出",
        },
        translate: {
          label: "翻译",
          caption:
            "在阅读模式中直接调用 macOS 内置的 Apple 翻译（macOS 15+）翻译文稿，代码与排版保持原样。",
          alt: "在 Tilde 阅读模式中翻译后的 README.ja.md，行内代码、粗体、引用与代码块格式均保持原样",
        },
      },
    },
    nonGoals: {
      heading: "Tilde 不做的事。",
      list: [
        "没有终端。",
        "没有 Git。",
        "没有插件。",
        "没有项目浏览器。",
        "没有笔记数据库。",
        "没有同步。",
        "没有账户。",
        "没有 AI。",
      ],
      closing:
        "Tilde 不是缩小版的 IDE。如果你需要这些功能，Tilde 并不是合适的工具——而这正是有意为之。",
    },
    privacy: {
      heading: "你的文字，只属于你。",
      items: ["不上传至服务器", "无账户、无登录", "无云端存储", "不收集使用数据"],
      closing: "每一份文稿都只在你的 Mac 上处理。",
    },
    faq: {
      heading: "常见问题。",
      items: [
        {
          id: "faq-what-is-tilde",
          q: "Tilde 是什么？",
          a: "Tilde 是一款免费开源的 macOS 文本编辑器，专为打开单个纯文本或 Markdown 文件、读一读、改一行、然后关掉而设计。没有项目，没有插件，没有边栏。",
        },
        {
          id: "faq-free",
          q: "Tilde 是免费的吗？",
          a: "是的。Tilde 是以 MIT License 发布的免费开源软件，源代码公开在 GitHub 上。",
        },
        {
          id: "faq-macos-versions",
          q: "Tilde 支持哪些 macOS 版本？",
          a: "Tilde 可在 macOS 14 或更高版本上运行。在阅读模式中翻译文稿需要 macOS 15 或更高版本。",
        },
        {
          id: "faq-install",
          q: "如何安装 Tilde？",
          a: "有三种方式：从 GitHub 下载 .dmg，用 Homebrew 运行 brew install heyeuca/tap/tilde，或者从 Mac App Store 获取。",
        },
        {
          id: "faq-supported-files",
          q: "Tilde 能打开哪些文件？",
          a: "以 .txt 和 .md 为主，也能打开 .json、.yaml、.toml、.xml、.csv、.log、.env 等大多数 UTF 文本文件，以及 Dockerfile 这类没有扩展名的文件。一律以纯文本打开。",
        },
        {
          id: "faq-markdown-preview",
          q: "Tilde 能预览 Markdown 吗？",
          a: "可以，有两种方式。在编辑器中，标题和粗体会带上样式，语法标记仍然可见。阅读模式（⌘⇧R）会把整篇文稿连同表格和高亮代码块渲染为只读视图。",
        },
        {
          id: "faq-privacy-network",
          q: "Tilde 会收集数据或联网吗？",
          a: "Tilde 没有账户，不收集使用数据，也没有云端存储，文稿处理都在你的 Mac 上本地完成。不过，由你主动触发的操作仍可能涉及下载或联网，例如在阅读模式中选择翻译文稿时会调用 macOS 内置的 Apple 翻译，可能需要由 macOS 下载语言模型；在直接下载（GitHub）或 Homebrew 版本中，当你主动选择“检查更新”时，会从 GitHub 检查新版本。",
        },
        {
          id: "faq-ide",
          q: "Tilde 能替代 IDE 吗？",
          a: "不能，它也不是为此而做的。Tilde 没有终端、Git、插件、项目浏览器和 AI 功能。它适合快速阅读或稍微修改单个文件，而不是处理整个项目。",
        },
      ],
    },
    outro: {
      line: "打开文件，就好。",
      download: "下载 .dmg",
    },
    footer: {
      license: "Tilde 是以",
      licenseName: "MIT License",
      licenseSuffix: " 发布的免费开源软件。",
      github: "GitHub",
    },
  },
};
