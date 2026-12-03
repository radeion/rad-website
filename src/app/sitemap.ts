import type { MetadataRoute } from "next";
import site from "@/data/site.json";

const siteUrl = "https://www.radeion.ai";

const routes = [
  "",
  "/products",
  "/solutions",
  "/resources",
  "/company",
  "/demo",
  "/security",
  "/privacy",
  ...site.products.map(({ slug }) => `/products/${slug}`),
  ...site.solutions.map(({ slug }) => `/solutions/${slug}`),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/demo" ? 0.9 : 0.8,
  }));
}
