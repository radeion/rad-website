import { pageMetadata } from "@/lib/seo";
import { SectionIntro, SolutionGrid } from "@/components/sections";
import site from "@/data/site.json";

export const metadata = pageMetadata(
  "/solutions",
  "Healthcare Analytics Solutions",
  "Explore analytics and review workflows for health plans, health systems, ACOs, employers, and public programs.",
);

export default function SolutionsPage() {
  return (
    <main>
      <section className="section">
        <SectionIntro
          heading="h1"
          eyebrow="Solutions"
          title="Segment-specific views for enterprise healthcare buyers."
          body="Explore how Radeion supports health plans, health systems, ACOs, employers, and public programs."
        />
        <SolutionGrid />
      </section>
      <section className="section pt-0">
        <div className="grid gap-5">
          {site.solutions.map((solution) => (
            <div className="card p-6" key={solution.slug}>
              <p className="text-2xl font-black">{solution.name}</p>
              <p className="mt-3 leading-7 text-[var(--muted)]">
                {solution.summary}
              </p>
              <div className="mt-5 grid gap-3 md:grid-cols-4">
                {solution.priorities.map((priority) => (
                  <span
                    className="rounded-md bg-[var(--surface-strong)] px-3 py-3 text-sm font-bold text-[var(--muted)]"
                    key={priority}
                  >
                    {priority}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
