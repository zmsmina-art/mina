import { MetadataRoute } from "next";
import { getAllArticlesSorted, getAllTags, slugifyTag } from "@/data/articles";
import { getAllPersonas } from "@/data/positioning-grader-personas";
import { mediaUpdatedAt } from "@/lib/media";

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticlesSorted();
  const siteLastModified = new Date("2026-09-05");
  const profileLastModified = new Date("2026-09-11");
  // Track these pages separately so profile updates do not redate unrelated URLs.
  const homeLastModified = new Date("2026-11-15");
  const aboutLastModified = new Date("2026-11-15");
  const redesignLastModified = new Date("2026-10-23");

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `https://minamankarious.com/articles/${article.slug}`,
    lastModified: new Date(article.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    {
      url: "https://minamankarious.com",
      lastModified: homeLastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://minamankarious.com/about",
      lastModified: aboutLastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://minamankarious.com/work",
      lastModified: new Date("2026-11-15"),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: "https://minamankarious.com/articles",
      lastModified: redesignLastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: "https://minamankarious.com/media",
      lastModified: new Date(mediaUpdatedAt),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: "https://minamankarious.com/newsletter",
      lastModified: profileLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...articleEntries,
    ...getAllTags().map((tag) => ({
      url: `https://minamankarious.com/articles/tag/${slugifyTag(tag)}`,
      lastModified: profileLastModified,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    {
      url: "https://minamankarious.com/positioning-grader",
      lastModified: profileLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://minamankarious.com/roast",
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...getAllPersonas().map((persona) => ({
      url: `https://minamankarious.com/positioning-grader/${persona.slug}`,
      lastModified: profileLastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: "https://minamankarious.com/book",
      lastModified: profileLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://minamankarious.com/privacy",
      lastModified: profileLastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
