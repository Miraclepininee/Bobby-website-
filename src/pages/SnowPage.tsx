import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { EquipmentSilhouette } from '../components/EquipmentSilhouette';
import { PageHeader } from '../components/PageHeader';
import { BUSINESS_INFO, EQUIPMENT_FLEET, SERVICES } from '../data/business';

export function SnowPage() {
  const [snowPropertyType, setSnowPropertyType] = useState<'residential' | 'commercial'>('residential');
  const [drivewaySize, setDrivewaySize] = useState<'single' | 'double' | 'large'>('double');
  const [includeWalkway, setIncludeWalkway] = useState(false);
  const [includeSalting, setIncludeSalting] = useState(false);

  const snowService = SERVICES.find((s) => s.id === 'snow-ice')!;
  const snowFleet = EQUIPMENT_FLEET.filter((m) =>
    ['snow-plow-blower', 'kubota', 'jcb-loaders', 'super-duty'].includes(m.id)
  );

  const snowEstimate = useMemo(() => {
    if (snowPropertyType === 'commercial') {
      return {
        label: 'Custom Commercial Quote',
        ballpark: 'Commercial Snow: Custom Quote Requested',
        note: 'Quoted directly after an on site walkthrough of your parking lot and stacking zones.',
      };
    }
    const baseMin = drivewaySize === 'single' ? 600 : drivewaySize === 'double' ? 700 : 900;
    const baseMax = drivewaySize === 'single' ? 725 : drivewaySize === 'double' ? 875 : 1200;
    const walkwayAdd = includeWalkway ? 150 : 0;
    const saltAdd = includeSalting ? 175 : 0;
    const range = `$${(baseMin + walkwayAdd + saltAdd).toLocaleString()} to $${(baseMax + walkwayAdd + saltAdd).toLocaleString()} per season`;
    return {
      label: range,
      ballpark: `Residential Snow (${drivewaySize}${includeWalkway ? ' with walkway' : ''}${includeSalting ? ' with salting' : ''}): ${range}`,
      note: 'Estimated ballpark only. Final contract pricing is confirmed after a quick driveway check.',
    };
  }, [drivewaySize, includeSalting, includeWalkway, snowPropertyType]);

  return (
    <>
      <PageHeader
        dark
        breadcrumb={[
          { label: 'Services', to: '/services' },
          { label: 'Snow and Ice' },
        ]}
        eyebrow="Winter Division · Fully Insured"
        title="Reliable snow and ice management built for Eastern Ontario storms."
        description="Residential seasonal clearing starts from $600. Commercial parking lots are quoted individually after a quick walkthrough of access lanes and stacking space."
        action={{ label: 'Reserve Snow Walkthrough', to: '/book?service=snow-ice' }}
      />

      <section className="bg-surface border-b border-hairline">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
          <div className="bg-canvas border border-hairline p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 space-y-2">
                <p className="text-xs font-mono text-kubota">ESTIMATE HELPER</p>
                <h2 className="font-display text-2xl font-bold text-pine">
                  Plan your seasonal snow budget.
                </h2>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Select residential or commercial below, choose your driveway details, and send the ballpark straight into our booking form.
                </p>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="flex gap-1 p-1 bg-surface border border-hairline">
                  <button
                    type="button"
                    onClick={() => setSnowPropertyType('residential')}
                    className={`flex-1 py-2.5 px-3 text-xs font-semibold transition-colors cursor-pointer ${
                      snowPropertyType === 'residential' ? 'bg-pine text-white' : 'text-ink-muted hover:text-pine'
                    }`}
                  >
                    Residential
                  </button>
                  <button
                    type="button"
                    onClick={() => setSnowPropertyType('commercial')}
                    className={`flex-1 py-2.5 px-3 text-xs font-semibold transition-colors cursor-pointer ${
                      snowPropertyType === 'commercial' ? 'bg-pine text-white' : 'text-ink-muted hover:text-pine'
                    }`}
                  >
                    Commercial
                  </button>
                </div>

                {snowPropertyType === 'residential' ? (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'single', label: 'Single (1 to 2 cars)' },
                        { id: 'double', label: 'Double (3 to 4)' },
                        { id: 'large', label: 'Large or Long' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDrivewaySize(opt.id as 'single' | 'double' | 'large')}
                          className={`py-2.5 px-2 text-xs font-medium border transition-colors cursor-pointer ${
                            drivewaySize === opt.id
                              ? 'bg-kubota-tint border-kubota text-pine font-semibold'
                              : 'bg-surface border-hairline text-ink-muted hover:border-hairline-strong'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-5 text-sm text-ink">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={includeWalkway}
                          onChange={(e) => setIncludeWalkway(e.target.checked)}
                          className="w-4 h-4 accent-kubota"
                        />
                        Walkway shoveling
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={includeSalting}
                          onChange={(e) => setIncludeSalting(e.target.checked)}
                          className="w-4 h-4 accent-kubota"
                        />
                        Salting and ice control
                      </label>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-ink-muted bg-surface border border-hairline p-4 leading-relaxed">
                    Commercial plazas, retail storefronts, and industrial lots are priced individually after measuring square footage, loading docks, and snow stacking zones.
                  </p>
                )}
              </div>

              <div className="lg:col-span-3 flex flex-col items-start lg:items-end justify-center gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-hairline lg:pl-8">
                <p className="text-xs text-ink-muted">Estimated Range</p>
                <p className="font-mono text-xl font-semibold text-pine tabular-nums lg:text-right">
                  {snowEstimate.label}
                </p>
                <p className="text-xs text-ink-muted lg:text-right">{snowEstimate.note}</p>
                <Link
                  to={`/book?service=snow-ice&ballpark=${encodeURIComponent(snowEstimate.ballpark)}`}
                  className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap"
                >
                  Use in Booking Form
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-canvas border border-hairline overflow-hidden flex flex-col">
              <div className="w-full aspect-[16/9] bg-surface-muted overflow-hidden border-b border-hairline">
                <img
                  src="/src/assets/images/division_snow_ice_1798059176640.jpg"
                  alt="Orange tractor with snow blower clearing a freshly plowed residential driveway in Ontario"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-7 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-pine">
                  <ShieldCheck className="w-4 h-4 text-kubota" />
                  Protecting Interlock and Driveways
                </div>
                <h3 className="font-display text-2xl font-bold text-pine">
                  Built by a crew that installs stone, not just plows it.
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Because Breadman builds interlock driveways and walkways all summer, our operators know how to mark borders ahead of the first freeze, avoid scraping edges, and choose smart snow stacking zones before winter hits.
                </p>
                <ul className="pt-2 space-y-2 text-sm text-ink">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-kubota shrink-0 mt-0.5" />
                    <span>Pre season walkthrough to mark curbs, interlock edges, and beds.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-kubota shrink-0 mt-0.5" />
                    <span>Planned snow placement to reduce spring melt pooling and frost heave.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-kubota shrink-0 mt-0.5" />
                    <span>Spring sand and salt lot cleanup available when the thaw arrives.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-pine text-white border border-pine-border p-7 sm:p-8">
              <h3 className="font-display text-2xl font-bold mb-5">Winter Equipment Ready</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {snowFleet.map((machine) => (
                  <div key={machine.id} className="bg-pine-soft border border-pine-border p-4 space-y-2">
                    <EquipmentSilhouette type={machine.iconKey} tone="dark" />
                    <p className="font-display text-sm font-semibold text-white">{machine.name}</p>
                    <p className="text-xs text-[#bac7c0]">{machine.role}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-xs text-[#9cb0a5]">
                Dispatched across Napanee, Belleville, Kingston, and Bath. Call {BUSINESS_INFO.phoneDisplay} for urgent commercial quotes.
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {snowService.faqs.map((faq) => (
              <div key={faq.question} className="bg-canvas border border-hairline p-6">
                <h3 className="font-display text-base font-bold text-pine">{faq.question}</h3>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
