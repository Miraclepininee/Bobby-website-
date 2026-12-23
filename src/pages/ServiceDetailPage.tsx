import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { EquipmentSilhouette } from '../components/EquipmentSilhouette';
import { PageHeader } from '../components/PageHeader';
import { BUSINESS_INFO, EQUIPMENT_FLEET, SERVICES } from '../data/business';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const service = SERVICES.find((s) => s.id === slug);

  if (!service) {
    return <Navigate to="/services" replace />;
  }

  const assignedFleet = EQUIPMENT_FLEET.filter((m) => service.equipmentIds.includes(m.id));
  const otherServices = SERVICES.filter((s) => s.id !== service.id).slice(0, 3);

  const SERVICE_IMAGES: Record<string, { src: string; alt: string }> = {
    'lawn-care': {
      src: '/src/assets/images/division_lawn_care_1798059175612.jpg',
      alt: 'Freshly mowed residential lawn with crisp diagonal stripes and clean mulch bed edging',
    },
    'interlock-hardscape': {
      src: '/src/assets/images/division_hardscape_1798059177243.jpg',
      alt: 'Completed interlocking stone patio and pool surround with armour stone retaining steps',
    },
    'excavation-grading': {
      src: '/src/assets/images/division_excavation_1798059178196.jpg',
      alt: 'Orange tractor and mini excavator beside a compacted gravel shed pad and graded driveway',
    },
    'lot-sweeping': {
      src: '/src/assets/images/division_excavation_1798059178196.jpg',
      alt: 'Heavy equipment prepared for commercial cleanup, grading, and sweeping work',
    },
    'snow-ice': {
      src: '/src/assets/images/division_snow_ice_1798059176640.jpg',
      alt: 'Orange tractor with snow blower beside a freshly cleared Ontario driveway',
    },
    'seasonal-maintenance': {
      src: '/src/assets/images/division_lawn_care_1798059175612.jpg',
      alt: 'Well maintained residential grounds ready for every season',
    },
  };
  const heroPhoto = SERVICE_IMAGES[service.id] ?? SERVICE_IMAGES['lawn-care'];

  return (
    <>
      <PageHeader
        breadcrumb={[
          { label: 'Services', to: '/services' },
          { label: service.shortTitle },
        ]}
        eyebrow={`${service.index}. ${service.divisionLabel}`}
        title={service.title}
        description={service.summary}
        action={{ label: `Book ${service.shortTitle}`, to: `/book?service=${service.id}` }}
      />

      <section className="bg-canvas border-b border-hairline">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-10">
              <div className="bg-surface border border-hairline overflow-hidden">
                <div className="w-full aspect-[16/9] bg-surface-muted overflow-hidden border-b border-hairline">
                  <img
                    src={heroPhoto.src}
                    alt={heroPhoto.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-7 sm:p-9 space-y-4">
                  <h2 className="font-display text-2xl font-bold text-pine">Overview</h2>
                  <p className="text-base leading-relaxed text-ink-muted">
                    {service.longDescription}
                  </p>
                  <p className="pt-3 border-t border-hairline text-sm font-medium text-pine">
                    {service.seasonalNote}
                  </p>
                </div>
              </div>

              <div className="bg-surface border border-hairline p-7 sm:p-9">
                <h2 className="font-display text-2xl font-bold text-pine mb-6">
                  What is included
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {service.included.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-ink">
                      <Check className="w-4 h-4 text-kubota shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-surface border border-hairline p-7 sm:p-9">
                <h2 className="font-display text-2xl font-bold text-pine mb-6">
                  How this job runs
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {service.processSteps.map((step, i) => (
                    <div key={step.title} className="pb-4 border-b border-hairline sm:border-b-0">
                      <p className="font-mono text-xs font-semibold text-kubota mb-1">
                        0{i + 1}. Step
                      </p>
                      <h3 className="font-display text-base font-bold text-pine">{step.title}</h3>
                      <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">{step.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              {assignedFleet.length > 0 && (
                <div className="bg-pine text-white border border-pine-border p-7 sm:p-9">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <h2 className="font-display text-2xl font-bold">
                      Equipment assigned to this service
                    </h2>
                    <Link to="/fleet" className="text-xs font-semibold text-[#f3b084] hover:text-white">
                      View full fleet
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {assignedFleet.map((machine) => (
                      <div key={machine.id} className="bg-pine-soft border border-pine-border p-4 flex items-center gap-4">
                        <EquipmentSilhouette type={machine.iconKey} tone="dark" />
                        <div>
                          <p className="font-display text-sm font-semibold text-white">{machine.name}</p>
                          <p className="text-xs text-[#bac7c0] mt-0.5">{machine.category}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {service.faqs.length > 0 && (
                <div className="bg-surface border border-hairline p-7 sm:p-9 space-y-5">
                  <h2 className="font-display text-2xl font-bold text-pine">
                    Common questions
                  </h2>
                  <div className="divide-y divide-hairline">
                    {service.faqs.map((faq) => (
                      <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                        <h3 className="font-display text-base font-semibold text-pine">
                          {faq.question}
                        </h3>
                        <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-surface border border-hairline p-6 space-y-4">
                <p className="text-xs font-mono text-ink-muted">REQUEST AN ESTIMATE</p>
                <h3 className="font-display text-xl font-bold text-pine">
                  Schedule {service.shortTitle}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {service.note}
                </p>
                <Link
                  to={`/book?service=${service.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors"
                >
                  Open Booking Form
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <p className="pt-2 border-t border-hairline text-xs text-ink-muted font-mono">
                  Direct line: <a href={BUSINESS_INFO.phoneHref} className="text-pine hover:underline">{BUSINESS_INFO.phoneDisplay}</a>
                </p>
              </div>

              <div className="bg-surface border border-hairline p-6 space-y-3">
                <p className="text-xs font-mono text-ink-muted">OTHER SERVICES</p>
                <div className="divide-y divide-hairline">
                  {otherServices.map((other) => (
                    <Link
                      key={other.id}
                      to={other.id === 'snow-ice' ? '/snow' : `/services/${other.id}`}
                      className="py-3 flex items-center justify-between gap-3 text-sm font-medium text-pine hover:text-kubota"
                    >
                      <span>{other.shortTitle}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
