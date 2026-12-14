import { ArrowUpRight } from "lucide-react";
import type { Article } from "@/data/articles";
interface ArticleCardProps {
  article: Omit<Article, "content"> | Article;
  index?: number;
  animationMode?: "reveal" | "static";
  enableRouteTransition?: boolean;
  headingLevel?: "h2" | "h3";
}
export default function ArticleCard({
  article,
  headingLevel: Heading = "h3",
}: ArticleCardProps) {
  const date = new Date(`${article.publishedAt}T00:00:00Z`).toLocaleDateString(
    "en-US",
    { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" },
  );
  return (
    <a href={`/articles/${article.slug}`} className="mm-article-card">
      <div className="mm-article-card-meta">
        <span>{article.tags.slice(0, 2).join(" / ")}</span>
        <time dateTime={article.publishedAt}>{date}</time>
      </div>
      <div className="mm-article-card-main">
        <div>
          <Heading>{article.title}</Heading>
          <p>{article.excerpt}</p>
          <span className="mm-article-reading">{article.readingTime}</span>
        </div>
        <ArrowUpRight size={26} aria-hidden="true" />
      </div>
    </a>
  );
}
