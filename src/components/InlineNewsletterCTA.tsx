import NewsletterForm from "@/components/NewsletterForm";
export default function InlineNewsletterCTA() {
  return (
    <aside className="mm-inline-newsletter" aria-label="Newsletter">
      <h3>A little more like this.</h3>
      <p>
        New essays and notes from what I’m building, delivered occasionally.
      </p>
      <NewsletterForm />
    </aside>
  );
}
