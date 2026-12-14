/* eslint-disable @next/next/no-html-link-for-pages -- Main pages are standalone HTML documents. */
'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main-content" className="mm-lost">
      <p className="mm-eyebrow">Error</p>
      <h1>Something went wrong.</h1>
      <p className="mm-lede">Try loading the page again, or head back home.</p>
      <div className="mm-lost-actions">
        <button onClick={reset} className="accent-btn">Try again</button>
        <a href="/" className="ghost-btn">Go home</a>
        <a href="/articles" className="ghost-btn">Read articles</a>
      </div>
    </main>
  );
}
