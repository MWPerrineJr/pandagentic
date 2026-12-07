import { useEffect } from "react";
import { ShieldCheck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { CONTACT_EMAIL, company } from "@/data/site";
import { LEGAL_EFFECTIVE_DATE, legalDocuments, legalSummary } from "@/data/legal";

export default function Legal() {
  const { hash, key } = useLocation();

  // Visitors arrive from the footer, so without this they would land at the bottom of the page.
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) {
      target.scrollIntoView({ behavior: "instant" });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [hash, key]);

  return (
    <div className="container py-16 lg:py-24">
      <div className="max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">Legal</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Terms, privacy, and data protection</h1>
        <p className="mt-4 text-muted-foreground">Effective {LEGAL_EFFECTIVE_DATE}</p>

        <div className="mt-8 rounded-xl border border-primary/25 bg-section-glow p-6">
          <p className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" /> The short version
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground marker:text-primary">
            {legalSummary.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <nav aria-label="Legal sections" className="mt-8 flex flex-wrap gap-3">
          {legalDocuments.map((doc) => (
            <Link
              key={doc.id}
              to={`#${doc.id}`}
              className="rounded-md border border-primary/40 px-4 py-2 text-sm font-medium hover:border-primary/70 hover:bg-primary/10"
            >
              {doc.title}
            </Link>
          ))}
        </nav>

        {legalDocuments.map((doc) => (
          <section
            key={doc.id}
            id={doc.id}
            aria-labelledby={`${doc.id}-heading`}
            className="mt-12 scroll-mt-16 border-t border-border/70 pt-10"
          >
            <h2 id={`${doc.id}-heading`} className="text-3xl font-semibold tracking-tight">
              {doc.title}
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">{doc.intro}</p>
            {doc.clauses.map((clause, index) => (
              <div key={clause.title} className="mt-8">
                <h3 className="text-lg font-semibold">
                  {index + 1}. {clause.title}
                </h3>
                {clause.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
                {clause.bullets ? (
                  <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground marker:text-primary">
                    {clause.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </section>
        ))}

        <section className="mt-12 border-t border-border/70 pt-10">
          <h2 className="text-2xl font-semibold tracking-tight">Questions</h2>
          <p className="mt-3 text-muted-foreground">
            {company.name}, {company.location}.{" "}
            <a className="text-primary hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
