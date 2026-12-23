import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { BUSINESS_INFO, SERVICES } from '../data/business';
import type { ServiceCategory } from '../types/booking';

const FILTER_TABS: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'lawn', label: 'Lawn and Garden' },
  { id: 'hardscape', label: 'Hardscape and Outdoor' },
  { id: 'excavation', label: 'Excavation and Grading' },
  { id: 'commercial', label: 'Commercial and Snow' },
];

export function ServicesPage() {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');

  const visibleServices = useMemo(() => {
    if (activeCategory === 'all') return SERVICES;
    return SERVICES.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Services' }]}
        eyebrow="Divisions and Capabilities"
        title="Full service grounds, stone, excavation, and winter property care."
        description={BUSINESS_INFO.bookingBanner}
        action={{ label: 'Book Free Estimate', to: '/book' }}
      />

      <section className="bg-canvas">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-surface border border-hairline w-fit mb-10" role="tablist" aria-label="Filter services">
            {FILTER_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active ? 'bg-pine text-white' : 'text-ink-muted hover:text-pine'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleServices.map((service) => (
              <article
                key={service.id}
                className="bg-surface border border-hairline p-7 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs font-mono text-ink-muted mb-4">
                    <span>{service.index}. {service.divisionLabel}</span>
                    <span>{service.categoryLabel}</span>
                  </div>

                  <h2 className="font-display text-2xl font-bold text-pine tracking-tight">
                    {service.title}
                  </h2>

                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-ink-muted">
                    {service.longDescription}
                  </p>

                  <ul className="mt-6 pt-5 border-t border-hairline grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {service.included.map((item) => (
                      <li key={item} className="text-sm text-ink flex items-baseline gap-2">
                        <span className="text-kubota font-mono text-xs" aria-hidden="true">+</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to={service.id === 'snow-ice' ? '/snow' : `/services/${service.id}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-pine hover:text-kubota transition-colors"
                  >
                    Read full scope and FAQ
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/book?service=${service.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap"
                  >
                    Book This Service
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
