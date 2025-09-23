import React, { useMemo, useState } from 'react';
import { faqCategories } from '../data/faq';
import FaqSection from '../components/faq/FaqSection';
import { Search } from 'lucide-react';

const Faq: React.FC = () => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return faqCategories;
    return faqCategories
      .map(cat => ({
        ...cat,
        items: cat.items.filter(item =>
          (item.q + ' ' + item.a + ' ' + (item.tags || []).join(' ')).toLowerCase().includes(q)
        ),
      }))
      .filter(cat => cat.items.length > 0);
  }, [query]);

  const faqLdJson = useMemo(() => {
    const mainEntity = faqCategories.flatMap(cat => cat.items.slice(0, 15)).map(item => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    }));
    return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity };
  }, []);

  return (
    <div className="pt-24 pb-16 bg-neutral-offwhite">
      <div className="container mx-auto px-4">
        {/* Hero */}
        <div className="text-center mb-16">
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-neutral-ink mb-6">Questions Fréquentes</h1>
          <p className="font-nunito text-neutral-body max-w-3xl mx-auto text-lg">
            Trouvez les réponses à vos questions sur nos services, le déroulement des séances et les informations pratiques.
          </p>
        </div>

        {/* Sommaire & Recherche */}
        <div className="sticky top-16 bg-neutral-offwhite py-4 z-10 mb-12">
          <div className="max-w-3xl mx-auto">
            <div className="relative mb-4">
              <input
                type="search"
                placeholder="Rechercher une question..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 font-nunito text-neutral-body border border-neutral-line rounded-full shadow-soft focus:ring-2 focus:ring-brand-light focus:outline-none"
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <Search className="text-neutral-body/60" />
              </div>
            </div>
            <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-center">
              {faqCategories.map(cat => (
                <a key={cat.id} href={`#${cat.id}`} className="font-nunito text-neutral-body hover:text-brand transition-colors">
                  {cat.title}
                </a>
              ))}
            </nav>
          </div>
        </div>

        {/* Sections */}
        <div className="max-w-3xl mx-auto">
          {filtered.length > 0 ? (
            filtered.map(cat => <FaqSection key={cat.id} category={cat} />)
          ) : (
            <div className="text-center py-12">
              <p className="font-nunito text-neutral-body">Aucun résultat trouvé pour "{query}".</p>
            </div>
          )}
        </div>

        {/* SEO JSON-LD */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLdJson) }} />
      </div>
    </div>
  );
};

export default Faq;
