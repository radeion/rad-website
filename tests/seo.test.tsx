import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { GoogleAnalytics } from "@/components/google-analytics";
import { metadata as home } from "@/app/page";
import { metadata as products } from "@/app/products/page";
import { metadata as solutions } from "@/app/solutions/page";
import { metadata as resources } from "@/app/resources/page";
import { metadata as company } from "@/app/company/page";
import { metadata as demo } from "@/app/demo/page";
import { metadata as security } from "@/app/security/page";
import { metadata as privacy } from "@/app/privacy/page";
import sitemap from "@/app/sitemap";

vi.mock("next/script", () => ({
  default: ({
    id,
    src,
    children,
  }: {
    id?: string;
    src?: string;
    children?: string;
  }) => (
    <div data-id={id} data-src={src}>
      {children}
    </div>
  ),
}));

it.each([
  ["/", home, true],
  ["/products", products, true],
  ["/solutions", solutions, true],
  ["/resources", resources, true],
  ["/company", company, true],
  ["/demo", demo, true],
  ["/security", security, false],
  ["/privacy", privacy, false],
] as const)(
  "publishes matching metadata and sitemap policy for %s",
  (path, metadata, index) => {
    const url = "https://www.radeion.ai" + path;
    expect(metadata).toMatchObject({
      title: expect.any(String),
      description: expect.any(String),
      alternates: { canonical: url },
      openGraph: {
        url,
        title: metadata.title + " | Radeion.ai",
        description: metadata.description,
      },
      robots: { index, follow: true },
    });
    expect(sitemap().some((entry) => entry.url === url)).toBe(index);
  },
);

it.each([undefined, "", "invalid", "G-TEST';alert(1)"])(
  "omits analytics for missing or invalid ID %s",
  (id) => {
    vi.stubEnv("GOOGLE_ANALYTICS_ID", id);
    expect(renderToStaticMarkup(<GoogleAnalytics />)).toBe("");
  },
);

it("configures Google Analytics for a valid measurement ID", () => {
  vi.stubEnv("GOOGLE_ANALYTICS_ID", "G-TEST123");
  const markup = renderToStaticMarkup(<GoogleAnalytics />);
  expect(markup).toContain(
    "https://www.googletagmanager.com/gtag/js?id=G-TEST123",
  );
  expect(markup).toContain("gtag(&#x27;config&#x27;, &#x27;G-TEST123&#x27;");
  expect(markup).toContain("allow_ad_personalization_signals: false");
});
