"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import ArticleCard from "@/components/ArticleCard";
import type { ArticleSummary } from "@/data/articles";
export default function ArticlesPageClient({
  articles,
}: {
  articles: ArticleSummary[];
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [tags, setTags] = useState<string[]>([]);
  const allTags = useMemo(
    () => Array.from(new Set(articles.flatMap((a) => a.tags))).sort(),
    [articles],
  );
  const filtered = useMemo(
    () =>
      articles
        .filter(
          (a) =>
            (!tags.length || a.tags.some((t) => tags.includes(t))) &&
            [a.title, a.excerpt, ...a.tags]
              .join(" ")
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
        )
        .sort((a, b) =>
          sort === "newest"
            ? b.publishedAt.localeCompare(a.publishedAt)
            : a.publishedAt.localeCompare(b.publishedAt),
        ),
    [articles, tags, query, sort],
  );
  const clear = () => {
    setQuery("");
    setTags([]);
  };
  return (
    <main id="main-content" className="mm-articles-page mm-wrap">
      <header className="mm-page-heading">
        <p className="mm-eyebrow">The notebook · {articles.length} essays</p>
        <h1>
          Work in progress.
          <br />
          <em>Thoughts included.</em>
        </h1>
        <p className="mm-lede">
          Essays by{" "}
          <Link href="/about" className="underline underline-offset-4">
            Mina Mankarious
          </Link>{" "}
          on building things, finding perspective, and figuring it out along the way.
        </p>
      </header>
      <div className="mm-article-controls">
        <label className="mm-search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search articles</span>
          <input
            type="search"
            placeholder="Find something worth reading…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              type="button"
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}
        </label>
        <label className="mm-sort">
          <span className="sr-only">Sort articles</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
        <details className="mm-topic-filter">
          <summary>
            <SlidersHorizontal size={17} />
            Topics {tags.length > 0 && `(${tags.length})`}
          </summary>
          <div
            className="mm-topic-options"
            role="group"
            aria-label="Filter articles by topic"
          >
            <button
              type="button"
              onClick={() => setTags([])}
              aria-pressed={!tags.length}
            >
              All topics
            </button>
            {allTags.map((t) => (
              <button
                type="button"
                key={t}
                aria-pressed={tags.includes(t)}
                onClick={() =>
                  setTags((current) =>
                    current.includes(t)
                      ? current.filter((x) => x !== t)
                      : [...current, t],
                  )
                }
              >
                {t}
              </button>
            ))}
          </div>
        </details>
      </div>
      <div className="mm-article-results">
        <p role="status" aria-live="polite">
          {query || tags.length
            ? `${filtered.length} of ${articles.length} essays`
            : "The latest writing"}
        </p>
        {(query || tags.length > 0) && (
          <button type="button" onClick={clear}>
            Clear filters <X size={14} />
          </button>
        )}
      </div>
      {filtered.length ? (
        <ul className="mm-article-list">
          {filtered.map((a) => (
            <li key={a.slug}>
              <ArticleCard article={a} headingLevel="h2" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mm-empty">
          <h2>No essays found.</h2>
          <p>Try another word or clear your topic filters.</p>
          <button
            className="mm-button mm-button-blue"
            type="button"
            onClick={clear}
          >
            Show all writing
          </button>
        </div>
      )}
    </main>
  );
}
