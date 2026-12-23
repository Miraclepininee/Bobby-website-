import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EquipmentSilhouette } from '../components/EquipmentSilhouette';
import { PageHeader } from '../components/PageHeader';
import { BUSINESS_INFO, EQUIPMENT_FLEET } from '../data/business';

export function FleetPage() {
  return (
    <>
      <PageHeader
        dark
        breadcrumb={[{ label: 'Equipment Fleet' }]}
        eyebrow="Owned Iron · Snow Road Dispatch"
        title="The equipment is on our yard, not on a rental waitlist."
        description="Owning and maintaining our tractors, excavation machines, wheel loaders, and trucks keeps residential builds and commercial routes moving on schedule."
        action={{ label: 'Book a Walkthrough', to: '/book' }}
      />

      <section className="bg-canvas border-b border-hairline">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {EQUIPMENT_FLEET.map((machine) => (
              <article
                key={machine.id}
                className="bg-surface border border-hairline p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="p-3 bg-canvas border border-hairline w-fit">
                    <EquipmentSilhouette type={machine.iconKey} tone="light" />
                  </div>
                  <div>
                    <p className="text-xs font-mono text-kubota">{machine.category}</p>
                    <h2 className="mt-1 font-display text-lg font-bold text-pine">
                      {machine.name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {machine.role}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-14 bg-surface border border-hairline p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-mono text-kubota">WHY OWNED EQUIPMENT MATTERS</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-pine">
                Faster scheduling, clean material delivery, reliable storm response.
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                From hauling topsoil, mulch, and gravel with our dump truck to digging tight drainage trenches with the mini excavator and clearing heavy drifts with plows, blowers, and JCB wheel loaders, we arrive ready to work directly from {BUSINESS_INFO.address}.
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                to="/book?service=excavation-grading"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap"
              >
                Schedule Site Prep
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
