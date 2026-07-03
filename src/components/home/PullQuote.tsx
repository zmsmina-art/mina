import { motionDelay } from '@/lib/utils';

interface PullQuoteProps {
  quote: React.ReactNode;
  label?: string;
}

/**
 * Editorial pull-quote moment: a quiet serif statement set between sections.
 * One eyebrow, one line — no decoration. The white space is the design.
 */
export default function PullQuote({ quote, label = 'Operating thesis' }: PullQuoteProps) {
  return (
    <div className="pull-quote page-gutter">
      <div className="pull-quote-inner">
        <p className="pull-quote-label" data-motion="fade">{label}</p>
        <p className="pull-quote-text" data-motion="rise" style={motionDelay(90)}>
          {quote}
        </p>
      </div>
    </div>
  );
}
