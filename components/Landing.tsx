import BrewCommand from "@/components/BrewCommand";
import DownloadActions from "@/components/DownloadActions";
import JsonLd from "@/components/JsonLd";
import LangLink from "@/components/LangLink";
import ShowcaseTabs from "@/components/ShowcaseTabs";
import TrackedLink from "@/components/TrackedLink";
import TildeMark from "@/components/TildeMark";
import {
  APP_STORE_URL,
  BREW_COMMAND,
  content,
  FEATURE_SHOWCASE_ITEMS,
  GITHUB_URL,
  LANG_HOME,
  LICENSE_URL,
  type Lang,
} from "@/lib/content";

export default function Landing({ lang }: { lang: Lang }) {
  const t = content[lang];
  const featureShowcaseItems = FEATURE_SHOWCASE_ITEMS.map((entry) => ({
    ...entry,
    ...t.featureShowcase.items[entry.id],
  }));

  return (
    <>
      <JsonLd lang={lang} />
      <header className="nav">
        <a className="nav-brand" href={LANG_HOME[lang]}>
          <TildeMark className="nav-tilde" />
          Tilde
        </a>
        <TrackedLink
          event="click_github"
          location="nav"
          className="nav-link"
          href={GITHUB_URL}
        >
          {t.nav.github}
        </TrackedLink>
      </header>

      <main>
        <section className="hero">
          <TildeMark className="hero-mark" />
          <h1>{t.hero.title}</h1>
          <p className="hero-subtitle">{t.hero.subtitle}</p>
          <div className="hero-actions">
            <DownloadActions hero={t.hero} location="hero" />
          </div>
          <p className="hero-fineprint">
            {t.hero.fineprint}
            {!APP_STORE_URL && (
              <span className="hero-fineprint-note">
                <span aria-hidden="true" className="hero-fineprint-dot">
                  {" · "}
                </span>
                {t.hero.appStoreNote}
              </span>
            )}
          </p>
          <BrewCommand
            command={BREW_COMMAND}
            copyLabel={t.hero.copy}
            copiedLabel={t.hero.copied}
          />
        </section>

        <section className="showcase">
          <ShowcaseTabs
            items={t.showcase.items}
            ariaLabel={t.showcase.ariaLabel}
            defaultId={t.showcase.defaultId}
          />
        </section>


        <section className="features">
          <h2 className="section-heading">{t.features.heading}</h2>
          <div className="features-grid">
            {t.features.items.map((f) => (
              <div className="feature" key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </div>
            ))}
          </div>
          <p className="features-also">{t.features.also}</p>
        </section>

        <section id="highlights" className="feature-showcase">
          <h2 className="section-heading">{t.featureShowcase.heading}</h2>
          <ShowcaseTabs
            items={featureShowcaseItems}
            ariaLabel={t.featureShowcase.ariaLabel}
            defaultId={t.featureShowcase.defaultId}
            idPrefix="feature-showcase"
            tabsPosition="top"
          />
        </section>

        <section className="nongoals">
          <h2 className="section-heading">{t.nonGoals.heading}</h2>
          <ul className="nongoals-list">
            {t.nonGoals.list.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
          <p className="nongoals-closing">{t.nonGoals.closing}</p>
        </section>

        <section className="privacy">
          <h2 className="section-heading">{t.privacy.heading}</h2>
          <ul className="privacy-list">
            {t.privacy.items.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <p className="privacy-closing">{t.privacy.closing}</p>
        </section>

        <section id="faq" className="faq">
          <h2 className="section-heading">{t.faq.heading}</h2>
          {/* Native <details>: closed by default, no client JS, and the
              answers stay in the static HTML for crawlers and find-in-page. */}
          <div className="faq-list">
            {t.faq.items.map((item) => (
              <details id={item.id} className="faq-item" key={item.id}>
                <summary>
                  <h3>{item.q}</h3>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="outro">
          <p className="outro-line">{t.outro.line}</p>
          <div className="outro-actions">
            <DownloadActions
              hero={{ ...t.hero, download: t.outro.download }}
              location="outro"
              primaryOnly
            />
          </div>
        </section>
      </main>

      <footer className="footer">
        <TildeMark className="footer-tilde" />
        <p>
          {t.footer.license} <a href={LICENSE_URL}>{t.footer.licenseName}</a>
          {t.footer.licenseSuffix}
        </p>
        <p className="footer-links">
          <TrackedLink event="click_github" location="footer" href={GITHUB_URL}>
            {t.footer.github}
          </TrackedLink>
          {t.nav.otherLangs.map((l) => (
            <span key={l.hreflang}>
              <span aria-hidden="true"> · </span>
              <LangLink href={l.href} hreflang={l.hreflang}>
                {l.label}
              </LangLink>
            </span>
          ))}
        </p>
      </footer>
    </>
  );
}
