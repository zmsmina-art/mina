import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import ArticleShareButtons from "@/components/ArticleShareButtons";
import ReadingProgress from "@/components/ReadingProgress";
import TableOfContents from "@/components/TableOfContents";
import InlineNewsletterCTA from "@/components/InlineNewsletterCTA";
import TweetableQuote from "@/components/TweetableQuote";
import SilentViewTracker from "@/components/SilentViewTracker";
import ArticleEndCTA from "@/components/ArticleEndCTA";
import ArticleCard from "@/components/ArticleCard";
import type { Article, ArticleSummary } from "@/data/articles";
import { slugifyTag } from "@/data/articles";
import { extractHeadings, splitContentAfterH2 } from "@/lib/article-headings";

export default function ArticlePageClient({
  article,
  relatedArticles = [],
}: {
  article: Article;
  relatedArticles?: ArticleSummary[];
}) {
  const date = new Date(`${article.publishedAt}T00:00:00Z`).toLocaleDateString(
    "en-US",
    { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" },
  );
  const headings = extractHeadings(article.content);
  const split = splitContentAfterH2(article.content, 1);
  const textOf = (node: React.ReactNode): string =>
    typeof node === "string"
      ? node
      : typeof node === "number"
        ? String(node)
        : Array.isArray(node)
          ? node.map(textOf).join("")
          : node && typeof node === "object" && "props" in node
            ? textOf(
                (node as { props: { children?: React.ReactNode } }).props
                  .children,
              )
            : "";
  const components = {
    h2: ({ children, id }: { children?: React.ReactNode; id?: string }) => (
      <h2 id={id} tabIndex={-1}>
        {children}
      </h2>
    ),
    h3: ({ children, id }: { children?: React.ReactNode; id?: string }) => (
      <h3 id={id} tabIndex={-1}>
        {children}
      </h3>
    ),
    blockquote: ({ children }: { children?: React.ReactNode }) => (
      <TweetableQuote quote={textOf(children).trim()} />
    ),
  };
  const render = (content: string) => (
    <div className="mm-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
  return (
    <main id="main-content" className="mm-reading-page">
      <ReadingProgress />
      <article className="mm-reading-wrap">
        <header className="mm-reading-header">
          <Link href="/articles" className="mm-back">
            <ArrowLeft size={16} />
            All writing
          </Link>
          <div className="mm-reading-tags">
            {article.tags.map((tag) => (
              <Link
                key={tag}
                href={`/articles/tag/${slugifyTag(tag)}`}
                rel="tag"
                className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current"
              >
                {tag}
              </Link>
            ))}
          </div>
          <h1>{article.title}</h1>
          <div className="mm-reading-byline">
            <Link href="/about" rel="author">
              <Image src="/headshot.webp" alt="" width={40} height={40} />
              Mina Mankarious
            </Link>
            <time dateTime={article.publishedAt}>{date}</time>
            <span>{article.readingTime}</span>
          </div>
          <SilentViewTracker slug={article.slug} />
        </header>
        <TableOfContents headings={headings} />
        {split ? (
          <>
            {render(split[0])}
            <InlineNewsletterCTA />
            {render(split[1])}
          </>
        ) : (
          render(article.content)
        )}
        <div className="mm-share-row">
          <span>Pass it on.</span>
          <ArticleShareButtons slug={article.slug} title={article.title} />
        </div>
        <aside className="mm-author-note" aria-label="About the author">
          <Image
            src="/headshot.webp"
            alt="Mina Mankarious"
            width={76}
            height={92}
          />
          <div>
            <p className="mm-eyebrow">A note from</p>
            <Link href="/about" rel="author">
              Mina Mankarious <ArrowUpRight size={17} />
            </Link>
            <p>
              Founder of Olunix and creator of Vantage. Building products, asking
              questions, and writing things down.
            </p>
          </div>
        </aside>
        <ArticleEndCTA tags={article.tags} />
      </article>
      {relatedArticles.length > 0 && (
        <section className="mm-related mm-wrap">
          <p className="mm-eyebrow">Keep reading</p>
          <h2>
            A few more
            <br />
            <em>open tabs.</em>
          </h2>
          <ul>
            {relatedArticles.map((a) => (
              <li key={a.slug}>
                <ArticleCard article={a} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
