import type { Metadata } from "next";

export const siteUrl = "https://www.radeion.ai";
export const siteName = "Radeion.ai";
export const siteImageUrl = `${siteUrl}/radeion-wordmark.png`;

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  index = true,
): Metadata {
  const url = new URL(path, siteUrl).href;
  const socialTitle = `${title} | ${siteName}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index, follow: true },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName,
      url,
      title: socialTitle,
      description,
      images: [
        {
          url: siteImageUrl,
          width: 1393,
          height: 282,
          alt: "Radeion.ai healthcare intelligence platform",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [siteImageUrl],
    },
  };
}
