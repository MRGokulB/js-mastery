import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const domain = "https://hub-bay-six-16.vercel.app";

  return [{ url: domain + "/" }];
}
