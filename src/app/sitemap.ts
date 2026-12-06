import type { MetadataRoute } from "next";
import site from "@/data/site.json";

import { siteUrl } from "@/lib/seo";

const routes = [
  "/",
  "/products",
  "/solutions",
  "/resources",
  "/company",
  "/demo",
  ...site.products.map(({ slug }) => `/products/${slug}`),
  ...site.solutions.map(({ slug }) => `/solutions/${slug}`),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({ url: new URL(route, siteUrl).href }));
}
