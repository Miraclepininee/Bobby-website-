import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { BUSINESS_INFO, COMMUNITY_ITEMS, HOW_WE_WORK } from '../data/business';

export function AboutPage() {
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'About' }]}
        eyebrow="Snow Road, Napanee"
        title="Local ownership, accountable crew, ready for any season."
        description="Founded and led by Bobby Breadman, Breadman Lawn and Landscape (also listed as Breadman Property Care) serves homes and commercial sites across Napanee, Belleville, Kingston, and Bath."
        action={{ label: 'Schedule With Bobby', to: '/book' }}
      />

      <section className="bg-canvas border-b border-hairline">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 bg-surface border border-hairline p-8 sm:p-10 space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-pine">
                {BUSINESS_INFO.sloganPrimary}. {BUSINESS_INFO.sloganSecondary}.
              </h2>
              <p className="text-base leading-relaxed text-ink-muted">
                Homeowners and commercial managers tell us the same thing: they want a contractor who answers the phone, shows up when promised, communicates clearly, and leaves the property spotless at the end of every shift.
              </p>
              <p className="text-base leading-relaxed text-ink-muted">
                Our crew, including Alex and Carl alongside Bobby, handles everything from weekly lawn care and interlock pool surrounds to excavation, foundation wetproofing, off hour parking lot sweeping, and insured winter snow clearing. Because we own our machines outright, we keep projects moving without subcontractor delays.
              </p>
              <div className="pt-4 border-t border-hairline grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs font-mono text-ink-muted">DISPATCH ADDRESS</p>
                  <p className="font-medium text-pine mt-1 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-kubota shrink-0" />
                    {BUSINESS_INFO.address}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-mono text-ink-muted">HOURS</p>
                  <p className="font-medium text-pine mt-1">{BUSINESS_INFO.hoursDisplay}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-pine text-white border border-pine-border p-8 space-y-5">
              <p className="text-xs font-mono text-[#f3b084]">DIRECT CONTACT</p>
              <h3 className="font-display text-2xl font-bold">
                Speak directly with our team.
              </h3>
              <p className="text-sm text-[#bac7c0] leading-relaxed">
                Whether you are reserving a 2027 interlock patio, scheduling a gravel shed pad, or requesting a commercial snow quote, we respond promptly during weekday hours.
              </p>
              <div className="space-y-2 pt-2 font-mono text-sm">
                <a href={BUSINESS_INFO.phoneHref} className="flex items-center gap-2 text-[#f3b084] hover:text-white">
                  <Phone className="w-4 h-4" />
                  {BUSINESS_INFO.phoneDisplay}
                </a>
                <a href={`mailto:${BUSINESS_INFO.emailPrimary}`} className="block text-xs text-[#d6e0da] hover:text-white">
                  {BUSINESS_INFO.emailPrimary}
                </a>
                <a href={`mailto:${BUSINESS_INFO.emailSecondary}`} className="block text-xs text-[#d6e0da] hover:text-white">
                  {BUSINESS_INFO.emailSecondary}
                </a>
              </div>
              <div className="pt-4 border-t border-pine-border">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors"
                >
                  Book Online Now
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-pine mb-6">
              Our Four Step Process
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {HOW_WE_WORK.map((item) => (
                <div key={item.step} className="bg-surface border border-hairline p-6">
                  <p className="font-mono text-sm font-semibold text-kubota mb-2">{item.step}.</p>
                  <h3 className="font-display text-lg font-bold text-pine">{item.title}</h3>
                  <p className="mt-2 text-sm text-ink-muted leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-hairline p-8">
            <h2 className="font-display text-xl font-bold text-pine mb-6">
              Rooted in the Local Community
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {COMMUNITY_ITEMS.map((item) => (
                <div key={item.id}>
                  <p className="text-xs font-mono text-kubota">{item.date}</p>
                  <p className="mt-1 font-display text-base font-semibold text-pine">{item.title}</p>
                  <p className="mt-1 text-sm text-ink-muted leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
