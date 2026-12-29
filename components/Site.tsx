import { content, links, type Lang } from "@/lib/content";
import { site } from "@/lib/page";
import Stage from "./Stage";

function Name({ children }: { children: string }) {
  return (
    <span className="name-line" aria-hidden="true">
      {Array.from(children).map((l, i) => (
        <span key={i} data-letter>
          {l}
        </span>
      ))}
    </span>
  );
}

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function Site({ lang }: { lang: Lang }) {
  const t = content[lang];
  const uai = { "@type": "CollegeOrUniversity", name: "Universidad Abierta Interamericana" };
  const profile = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: lang === "es" ? `${site}/` : `${site}/en`,
    inLanguage: lang,
    mainEntity: {
      "@type": "Person",
      "@id": `${site}/#lucas-quaroni`,
      name: "Lucas Quaroni",
      url: `${site}/`,
      description: t.description,
      jobTitle: t.hero.role,
      address: { "@type": "PostalAddress", addressLocality: "Rosario", addressRegion: "Santa Fe", addressCountry: "AR" },
      alumniOf: uai,
      hasCredential: t.studies.items.slice(0, 2).map((s) => ({
        "@type": "EducationalOccupationalCredential",
        name: s.name,
        credentialCategory: "degree",
        recognizedBy: uai,
      })),
      knowsAbout: ["Java", "Spring Boot", "TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Oracle", "Docker", "AWS", "LLM", "WhatsApp Business API"],
      sameAs: [links.linkedin, links.github],
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profile) }} />
      <a className="skip" href="#profile">
        {t.skip}
      </a>
      <Stage />

      <header className="bar">
        <a className="bar-name" href="#hero">
          Lucas Quaroni
        </a>
        <nav aria-label={t.nav.label}>
          {t.nav.items.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <div className="bar-end">
          <a href={t.nav.other.href} hrefLang={lang === "es" ? "en" : "es"} lang={lang === "es" ? "en" : "es"}>
            {t.nav.other.label}
          </a>
          <a className="pill" href={t.nav.cvHref} download>
            {t.nav.cv}
          </a>
        </div>
      </header>

      <main>
        <section id="hero" className="hero">
          <h1 className="name">
            <span className="sr">Lucas Quaroni</span>
            <Name>LUCAS</Name>
            <Name>QUARONI</Name>
          </h1>
          <div className="hero-foot">
            <p className="hero-role">{t.hero.role}</p>
            <p className="hero-lead">{t.hero.lead}</p>
            <p className="hero-hint">{t.hero.hint}</p>
          </div>
        </section>

        <section id="profile" className="part">
          <div className="sheet" data-stick>
            <h2>{t.profile.title}</h2>
            <p className="big">{t.profile.text}</p>
          </div>
        </section>

        <section id="enerminds" className="part">
          <div className="sheet" data-stick>
            <h2>{t.enerminds.title}</h2>
            <p className="role">
              {t.enerminds.role} <span>{t.enerminds.when}</span>
            </p>
            <p className="lead">{t.enerminds.lead}</p>
            <ul className="facts">
              {t.enerminds.list.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="tech">{t.enerminds.stack}</p>
          </div>
        </section>

        <section id="lumarsoft" className="part">
          <div className="sheet" data-stick>
            <h2>{t.lumarsoft.title}</h2>
            <p className="role">
              {t.lumarsoft.role} <span>{t.lumarsoft.when}</span>
            </p>
            <p className="lead">{t.lumarsoft.lead}</p>
            <dl className="cases">
              {t.lumarsoft.cases.map((c) => (
                <div key={c.name}>
                  <dt>{c.href ? <Out href={c.href}>{c.name}</Out> : c.name}</dt>
                  <dd>{c.text}</dd>
                </div>
              ))}
            </dl>
            <p className="tech">{t.lumarsoft.stack}</p>
            <p>
              <Out href={t.lumarsoft.link.href}>{t.lumarsoft.link.label}</Out>
            </p>
          </div>
        </section>

        <section id="epredios" className="part">
          <div className="sheet" data-stick>
            <h2>{t.epredios.title}</h2>
            <p className="role">
              {t.epredios.role} <span>{t.epredios.when}</span>
            </p>
            <p className="lead">{t.epredios.lead}</p>
            <ul className="facts">
              {t.epredios.list.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="tech">{t.epredios.stack}</p>
          </div>
        </section>

        <section id="projects" className="part">
          <div className="sheet" data-stick>
            <h2>{t.projects.title}</h2>
            <p className="lead">{t.projects.lead}</p>
            <dl className="cases">
              {t.projects.items.map((c) => (
                <div key={c.name}>
                  <dt>{c.href ? <Out href={c.href}>{c.name}</Out> : c.name}</dt>
                  <dd>
                    {c.text} <span className="tech-in">{c.tech}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="stack" className="part">
          <div className="sheet" data-stick>
            <h2>{t.stack.title}</h2>
            <dl className="cases">
              {t.stack.groups.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="studies" className="part">
          <div className="sheet" data-stick>
            <h2>{t.studies.title}</h2>
            <p className="lead">{t.studies.lead}</p>
            <ol className="years">
              {t.studies.items.map((s) => (
                <li key={s.name}>
                  <b>{s.year}</b>
                  <div>
                    <strong>{s.name}</strong>
                    <span>{s.place}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="contact" className="part last">
          <div className="sheet" data-stick>
            <h2>{t.contact.title}</h2>
            <p className="lead">{t.contact.lead}</p>
            <p className="mail">
              <a href={`mailto:${links.email}`}>{links.email}</a>
            </p>
            <ul className="links">
              <li>
                <Out href={links.linkedin}>LinkedIn</Out>
              </li>
              <li>
                <Out href={links.github}>GitHub</Out>
              </li>
              <li>
                <Out href={links.lumarsoft}>LumarSoft</Out>
              </li>
              <li>
                <a href={t.nav.cvHref} download>
                  {t.contact.cv}
                </a>
              </li>
            </ul>
            <p className="made">{t.contact.made}</p>
          </div>
        </section>
      </main>
    </>
  );
}
