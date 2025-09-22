import React from 'react';
import type { FaqCategory } from '../../data/faq';

type Props = {
  category: FaqCategory;
  limit?: number;
  ctaHref?: string;
};

export const FaqInline: React.FC<Props> = ({ category, limit = 4, ctaHref = '/faq#' + category.id }) => {
  const items = category.items.slice(0, limit);
  return (
    <aside className="faq-inline" style={{ marginTop: '2rem' }}>
      <h3 style={{ marginBottom: '0.5rem' }}>FAQ {category.title}</h3>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {items.map((item, idx) => (
          <li key={idx} style={{ marginBottom: '0.5rem' }}>
            <details>
              <summary style={{ cursor: 'pointer' }}>{item.q}</summary>
              <div style={{ marginTop: '0.25rem', whiteSpace: 'pre-wrap' }}>{item.a}</div>
            </details>
          </li>
        ))}
      </ul>
      <div style={{ marginTop: '0.5rem' }}>
        <a href={ctaHref}>Voir toutes les questions</a>
      </div>
    </aside>
  );
};

export default FaqInline;
