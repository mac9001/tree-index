import { useId } from 'react';

interface FaqItem {
  q: string;
  a: string;
}

interface Props {
  heading?: string;
  items: FaqItem[];
}

export function FaqAccordion({ heading = 'Frequently Asked Questions', items }: Props) {
  const headingId = useId();
  if (!items.length) return null;

  return (
    <section className="accordion" aria-labelledby={headingId}>
      <h2 id={headingId}>{heading}</h2>
      {items.map((item) => (
        <details key={item.q}>
          <summary>{item.q}</summary>
          <div className="accordion-body">
            <p>{item.a}</p>
          </div>
        </details>
      ))}
    </section>
  );
}
