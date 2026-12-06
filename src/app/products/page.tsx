import { pageMetadata } from "@/lib/seo";
import { ProductGrid, SectionIntro } from "@/components/sections";
import site from "@/data/site.json";

export const metadata = pageMetadata(
  "/products",
  "Healthcare Analytics Products",
  "Explore Radeion modules for risk analytics, clinical decision support, population health, program integrity, care management, and revenue cycle.",
);

export default function ProductsPage() {
  return (
    <main>
      <section className="section">
        <SectionIntro
          heading="h1"
          eyebrow="Products"
          title="Healthcare intelligence modules for clinical, financial, and operational teams."
          body="Explore six modules covering risk, clinical decisions, population health, program integrity, care management, and revenue cycle."
        />
        <ProductGrid />
      </section>
      <section className="section pt-0">
        <div className="grid gap-5">
          {site.products.map((product) => (
            <div className="card p-6" key={product.slug}>
              <p className="text-2xl font-black">{product.name}</p>
              <p className="mt-3 leading-7 text-[var(--muted)]">
                {product.summary}
              </p>
              <div className="mt-5 grid gap-3 md:grid-cols-4">
                {product.features.map((feature) => (
                  <span
                    className="rounded-md bg-[var(--surface-strong)] px-3 py-3 text-sm font-bold text-[var(--muted)]"
                    key={feature}
                  >
                    {feature}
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
