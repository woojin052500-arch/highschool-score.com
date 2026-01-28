import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://highschool-score.com",
      lastModified: new Date(),
    },
    {
      url: "https://highschool-score.com/about",
      lastModified: new Date(),
    },
    {
      url: "https://highschool-score.com/guide",
      lastModified: new Date(),
    },
  ];
}
