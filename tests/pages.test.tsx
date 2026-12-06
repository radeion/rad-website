import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import Home from "@/app/page";
import Layout, { metadata } from "@/app/layout";
import Template from "@/app/template";
import Company from "@/app/company/page";
import Demo from "@/app/demo/page";
import Privacy from "@/app/privacy/page";
import Products from "@/app/products/page";
import Resources from "@/app/resources/page";
import Security from "@/app/security/page";
import Solutions from "@/app/solutions/page";
import Product, {
  generateMetadata as productMeta,
  generateStaticParams as productParams,
} from "@/app/products/[slug]/page";
import Solution, {
  generateMetadata as solutionMeta,
  generateStaticParams as solutionParams,
} from "@/app/solutions/[slug]/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import site from "@/data/site.json";

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "geist" }),
  Geist_Mono: () => ({ variable: "geist-mono" }),
}));

it.each([
  [Home, "Explore products"],
  [Company, "Send message"],
  [Demo, "Send demo request"],
  [Privacy, "Privacy"],
  [Products, "Risk Analytics"],
  [Resources, "White papers"],
  [Security, "Security"],
  [Solutions, "Payers"],
] as const)("renders a public page with expected content", (Page, content) => {
  const markup = renderToStaticMarkup(<Page />);
  expect(markup).toContain(content);
  expect(markup.match(/<h1(?:\s|>)/g)).toHaveLength(1);
});

it("renders the shared navigation, theme setup, footer, and page wrapper", () => {
  const markup = renderToStaticMarkup(
    <Layout>
      <Template>Page content</Template>
    </Layout>,
  );
  for (const value of [
    'lang="en"',
    "radeion-theme",
    "application/ld+json",
    "Main navigation",
    'href="/products/risk-analytics"',
    'href="/solutions/payers"',
    "page-transition",
    "Page content",
    "<footer",
  ])
    expect(markup).toContain(value);
});

it.each([
  ["products", site.products, Product, productMeta, productParams],
  ["solutions", site.solutions, Solution, solutionMeta, solutionParams],
] as const)(
  "builds %s routes from the catalog and rejects unknown slugs",
  async (group, entries, Page, metadataFor, paramsFor) => {
    expect(paramsFor()).toEqual(entries.map(({ slug }) => ({ slug })));
    for (const { name, slug, summary } of entries) {
      const props = { params: Promise.resolve({ slug }) };
      const markup = renderToStaticMarkup(await Page(props));
      expect(markup.match(/<h1(?:\s|>)/g)).toHaveLength(1);
      expect(markup).toContain(name.replaceAll("&", "&amp;"));
      expect(await metadataFor(props)).toMatchObject({
        title: name,
        description: summary,
        alternates: { canonical: `https://www.radeion.ai/${group}/${slug}` },
      });
    }
    const missing = { params: Promise.resolve({ slug: "missing" }) };
    await expect(Page(missing)).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    await expect(metadataFor(missing)).rejects.toThrow(
      "NEXT_HTTP_ERROR_FALLBACK;404",
    );
  },
);

it("publishes the catalog URLs in the sitemap", () => {
  const entries = sitemap();
  const base = new URL(metadata.metadataBase!).origin;
  expect(robots().sitemap).toBe(base + "/sitemap.xml");
  expect(entries).toHaveLength(
    6 + site.products.length + site.solutions.length,
  );
  expect(entries.map(({ url }) => url)).toEqual(
    expect.arrayContaining([
      ...site.products.map(({ slug }) => `${base}/products/${slug}`),
      ...site.solutions.map(({ slug }) => `${base}/solutions/${slug}`),
    ]),
  );
});

it.each([
  ["products", site.products, Products],
  ["solutions", site.solutions, Solutions],
] as const)(
  "links every %s detail from the homepage, listing, and shared navigation",
  (group, entries, Listing) => {
    const pages = [
      renderToStaticMarkup(<Home />),
      renderToStaticMarkup(<Listing />),
      renderToStaticMarkup(<Layout>Page content</Layout>),
    ];
    const slugs = entries.map(({ slug }) => slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      for (const markup of pages) {
        expect(markup).toContain(`href="/${group}/${slug}"`);
      }
    }
  },
);
