import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid, SectionIntro } from "@/components/sections";
import site from "@/data/site.json";

type DetailPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return site.solutions.map((solution) => ({ slug: solution.slug }));
}

export async function generateMetadata({
  params,
}: DetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const solution = site.solutions.find((item) => item.slug === slug);
  if (!solution) notFound();

  return pageMetadata(`/solutions/${slug}`, solution.name, solution.summary);
}

export default async function SolutionDetailPage({ params }: DetailPageProps) {
  const { slug } = await params;
  const solution = site.solutions.find((item) => item.slug === slug);
  if (!solution) notFound();

  return (
    <main>
      <section className="section">
        <SectionIntro
          heading="h1"
          eyebrow="Solution"
          title={solution.name}
          body={solution.summary}
        />
        <div className="grid gap-4 md:grid-cols-4">
          {solution.priorities.map((priority) => (
            <div className="card p-5 font-black" key={priority}>
              {priority}
            </div>
          ))}
        </div>
        <div className="mt-8 flex gap-3">
          <Link className="button-primary" href="/demo">
            Request demo
          </Link>
          <Link className="button-secondary" href="/solutions">
            All solutions
          </Link>
        </div>
      </section>
      <section className="section pt-0">
        <SectionIntro
          eyebrow="Relevant modules"
          title="Product capabilities that support this segment."
          body="Explore the Radeion platform modules and their capabilities."
        />
        <ProductGrid />
      </section>
    </main>
  );
}
