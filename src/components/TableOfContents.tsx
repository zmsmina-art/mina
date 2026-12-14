"use client";
import type { TocHeading } from "@/lib/article-headings";
export default function TableOfContents({
  headings,
}: {
  headings: TocHeading[];
}) {
  if (!headings.length) return null;
  return (
    <details className="mm-toc">
      <summary>
        On this page <span aria-hidden="true">+</span>
      </summary>
      <nav aria-label="Table of contents">
        <ol>
          {headings.map((h) => (
            <li
              key={h.id}
              className={h.level === 3 ? "mm-toc-nested" : undefined}
            >
              <a
                href={`#${h.id}`}
                onClick={() => {
                  const target = document.getElementById(h.id);
                  target?.focus({ preventScroll: true });
                }}
              >
                {h.text}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
}
