import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Phone, ShieldCheck, Snowflake, Star } from 'lucide-react';
import {
  BUSINESS_INFO,
  COMMUNITY_ITEMS,
  HOW_WE_WORK,
  SERVICES,
  VERIFIED_HIGHLIGHTS,
} from '../data/business';

type SeasonKey = 'lawn' | 'hardscape' | 'excavation' | 'snow';

const HERO_TABS: {
  key: SeasonKey;
  label: string;
  to: string;
  image: string;
  alt: string;
  headline: string;
  detail: string;
  specs: string[];
  note: string;
}[] = [
  {
    key: 'lawn',
    label: 'Lawn Care',
    to: '/services/lawn-care',
    image: '/src/assets/images/division_lawn_care_1798059175612.jpg',
    alt: 'Freshly mowed Ontario residential lawn with crisp diagonal turf stripes, edged concrete walkway, and dark mulch garden bed',
    headline: 'Crisp turf, clean edges, steady weekday routes.',
    detail:
      'Residential and commercial mowing, mechanical edging, bed care, and spring and fall cleanups across the Highway 401 corridor.',
    specs: ['Weekly and bi weekly cuts', 'Clean mechanical edges', 'Mulch and garden beds'],
    note: '2027 routes open for booking',
  },
  {
    key: 'hardscape',
    label: 'Hardscape',
    to: '/services/interlock-hardscape',
    image: '/src/assets/images/division_hardscape_1798059177243.jpg',
    alt: 'Completed backyard interlocking stone patio and pool surround with natural limestone armour stone retaining wall steps',
    headline: 'Interlock patios, armour stone, and pool surrounds.',
    detail:
      'Engineered sub bases built for Ontario freeze thaw cycles, paired with tidy nightly site wrap ups and honest timelines.',
    specs: ['Interlock and stone edging', 'Retaining wall steps', 'Fences, decks, and gardens'],
    note: 'Reserving 2027 build dates',
  },
  {
    key: 'excavation',
    label: 'Excavation',
    to: '/services/excavation-grading',
    image: '/src/assets/images/division_excavation_1798059178196.jpg',
    alt: 'Orange compact tractor and mini excavator beside a freshly compacted gravel shed pad and graded driveway lane in rural Ontario',
    headline: 'Owned heavy iron for grading, pads, and wetproofing.',
    detail:
      'Direct dispatch with our Kubota tractor, mini excavator, skid steer, JCB wheel loaders, Case backhoe, and dump truck.',
    specs: ['Foundation wetproofing', 'Driveway gravel grading', 'Lot clearing and shed pads'],
    note: 'Dispatched from Snow Road, Napanee',
  },
  {
    key: 'snow',
    label: 'Snow & Ice',
    to: '/snow',
    image: '/src/assets/images/division_snow_ice_1798059176640.jpg',
    alt: 'Orange tractor with snow blower attachment beside a freshly plowed Ontario driveway with crisp snow banks',
    headline: 'Fully insured winter clearing built for heavy storms.',
    detail:
      'Seasonal residential driveways starting from $600 plus custom quoted commercial lots with dedicated plows, blowers, and loaders.',
    specs: ['Residential from $600', 'Commercial quotes on request', 'Plow and blower fleet'],
    note: 'Limited seasonal openings',
  },
];

function SeasonPhotoFrame({ image, alt }: { image: string; alt: string }) {
  return (
    <div className="relative w-full aspect-[16/9] bg-pine-soft overflow-hidden">
      <img
        src={image}
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center transition-opacity duration-200"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-pine/60 to-transparent pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}

export function HomePage() {
  const [activeSeason, setActiveSeason] = useState<SeasonKey>('lawn');
  const currentTab = HERO_TABS.find((t) => t.key === activeSeason) ?? HERO_TABS[0];

  return (
    <>
      <section className="bg-canvas border-b border-hairline">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-12 lg:pt-20 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-kubota mb-4">
                {BUSINESS_INFO.bookingBanner}
              </p>

              <h1 className="font-display font-bold text-pine tracking-tight leading-[1.04] text-[clamp(2.35rem,4.2vw,3.9rem)] max-w-xl">
                Built for Ontario seasons. Maintained without compromise.
              </h1>

              <p className="mt-6 text-base sm:text-lg leading-relaxed text-ink-muted max-w-xl">
                Headquartered on Snow Road in Napanee, {BUSINESS_INFO.owner} and crew deliver lawn care, interlock and armour stone builds, heavy excavation, commercial lot sweeping, and winter snow management from Belleville to Kingston.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap shrink-0"
                >
                  Book Free Estimate
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-pine border border-hairline-strong bg-surface hover:bg-surface-muted transition-colors whitespace-nowrap shrink-0 font-mono tabular-nums"
                >
                  <Phone className="w-4 h-4 text-kubota" />
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </div>

              <p className="mt-6 text-xs sm:text-sm text-ink-muted">
                {BUSINESS_INFO.sloganPrimary}
                <span className="mx-2 text-hairline-strong" aria-hidden="true">·</span>
                {BUSINESS_INFO.hoursDisplay}
              </p>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full bg-pine text-white border border-pine-border flex flex-col justify-between">
                <div className="border-b border-pine-border p-2 flex flex-wrap gap-1" role="tablist" aria-label="Service divisions">
                  {HERO_TABS.map((tab) => {
                    const active = tab.key === activeSeason;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveSeason(tab.key)}
                        className={`flex-1 min-w-[84px] py-2.5 px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          active ? 'bg-kubota text-white' : 'text-[#b7c4bd] hover:text-white hover:bg-pine-soft'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="border-b border-pine-border overflow-hidden">
                  <SeasonPhotoFrame image={currentTab.image} alt={currentTab.alt} />
                </div>

                <div className="p-6 sm:p-7 flex flex-col gap-4">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-white tracking-tight">
                      {currentTab.headline}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#bac7c0]">
                      {currentTab.detail}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-pine-border">
                    {currentTab.specs.map((spec) => (
                      <p key={spec} className="text-xs text-[#e1e8e4] font-medium">
                        {spec}
                      </p>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#9cb0a5]">{currentTab.note}</span>
                    <Link
                      to={currentTab.to}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f3b084] hover:text-white transition-colors whitespace-nowrap"
                    >
                      Explore {currentTab.label}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-hairline grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-pine tabular-nums">
                {BUSINESS_INFO.googleRating} / 5.0
              </p>
              <p className="mt-1 text-sm font-medium text-ink">Google Rating</p>
              <p className="mt-0.5 text-xs text-ink-muted">{BUSINESS_INFO.googleReviewsNote}</p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-pine tabular-nums">
                BBB {BUSINESS_INFO.bbbRating}
              </p>
              <p className="mt-1 text-sm font-medium text-ink">No complaints in 3 years</p>
              <p className="mt-0.5 text-xs text-ink-muted">Non accredited profile, 1 BBB review</p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-pine tabular-nums">
                From {BUSINESS_INFO.snowStartingPrice}
              </p>
              <p className="mt-1 text-sm font-medium text-ink">Seasonal residential snow</p>
              <p className="mt-0.5 text-xs text-ink-muted">Commercial quotes on request</p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-pine tabular-nums">
                8 Machines
              </p>
              <p className="mt-1 text-sm font-medium text-ink">Owned fleet in Napanee</p>
              <p className="mt-0.5 text-xs text-ink-muted">Kubota, JCB, Case, and trucks</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface border-b border-hairline">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-hairline">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-kubota mb-2">Specialized Divisions</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-pine">
                One local contractor across every season of your property.
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-pine hover:text-kubota transition-colors whitespace-nowrap"
            >
              View all services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service) => (
              <Link
                key={service.id}
                to={service.id === 'snow-ice' ? '/snow' : `/services/${service.id}`}
                className="group flex flex-col justify-between p-6 sm:p-7 bg-canvas border border-hairline hover:border-kubota transition-colors"
              >
                <div>
                  <p className="text-xs font-mono text-ink-muted mb-3">
                    {service.index}. {service.divisionLabel}
                  </p>
                  <h3 className="font-display text-xl font-bold text-pine group-hover:text-kubota transition-colors tracking-tight">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {service.summary}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between gap-2 text-sm font-semibold text-pine">
                  <span>View details</span>
                  <ArrowRight className="w-4 h-4 text-kubota transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-pine text-white border-b border-pine-border">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-[#f3b084]">
                <Snowflake className="w-4 h-4" />
                Dedicated Snow and Ice Division
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Seasonal residential snow removal starting from $600.
              </h2>
              <p className="text-base text-[#bac7c0] leading-relaxed max-w-2xl">
                Just like year round landscaping demands proper grading, winter clearing demands equipment that starts every storm. We run fully insured residential routes and custom quoted commercial lots backed by plows, blowers, JCB wheel loaders, Ford Super Duty trucks, and our orange Kubota tractor.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  to="/snow"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap"
                >
                  Open Snow Pricing Helper
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/fleet"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white border border-pine-border hover:bg-pine-soft transition-colors whitespace-nowrap"
                >
                  Inspect Full Fleet
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-px bg-pine-border border border-pine-border">
              {[
                { title: 'Residential Routes', value: 'From $600', note: 'Seasonal driveway clearing' },
                { title: 'Commercial Lots', value: 'Custom Quote', note: 'Plazas, offices, and yards' },
                { title: 'Insurance', value: 'Fully Insured', note: 'Residential and commercial' },
                { title: 'Corridor', value: '4 Towns', note: 'Napanee, Belleville, Kingston, Bath' },
              ].map((item) => (
                <div key={item.title} className="bg-pine-soft p-5">
                  <p className="text-xs font-mono text-[#9cb0a5]">{item.title}</p>
                  <p className="mt-1 font-display text-xl font-bold text-white">{item.value}</p>
                  <p className="mt-1 text-xs text-[#bac7c0]">{item.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-canvas border-b border-hairline">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-medium text-kubota mb-2">How We Work</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-pine">
              Clear estimates, honest timelines, spotless job sites.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_WE_WORK.map((item) => (
              <div key={item.step} className="bg-surface border border-hairline p-6">
                <p className="font-mono text-sm font-semibold text-kubota mb-3">{item.step}.</p>
                <h3 className="font-display text-lg font-bold text-pine">{item.title}</h3>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface border-b border-hairline">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-hairline">
            <div>
              <p className="text-sm font-medium text-kubota mb-2">Client Proof and Community</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-pine">
                Earned trust across Napanee and surrounding towns.
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-pine">
                <Star className="w-4 h-4 text-kubota" />
                Google {BUSINESS_INFO.googleRating} Stars
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-pine">
                <ShieldCheck className="w-4 h-4 text-kubota" />
                BBB {BUSINESS_INFO.bbbRating}
              </div>
              <Link
                to="/work"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-kubota hover:underline"
              >
                Read all highlights
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {VERIFIED_HIGHLIGHTS.map((item) => (
              <article key={item.id} className="bg-canvas border border-hairline p-6 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-ink-muted mb-2">{item.source}</p>
                  <h3 className="font-display text-xl font-bold text-pine">{item.title}</h3>
                  <p className="mt-3 text-sm text-ink-muted leading-relaxed">{item.summary}</p>
                </div>
                <p className="pt-3 border-t border-hairline text-xs font-medium text-ink">
                  {item.tags}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-hairline grid grid-cols-1 md:grid-cols-3 gap-6">
            {COMMUNITY_ITEMS.map((item) => (
              <div key={item.id}>
                <p className="text-xs font-mono text-kubota">{item.date}</p>
                <p className="mt-1 font-display text-base font-semibold text-pine">{item.title}</p>
                <p className="mt-1 text-sm text-ink-muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-canvas">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="bg-surface border border-hairline p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-kubota mb-2">Schedule Now</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-pine">
                Ready to get your property on Bobby’s 2027 calendar?
              </h2>
              <p className="mt-3 text-base text-ink-muted">
                Book an on site walkthrough in minutes with your Canadian postal code and preferred arrival window, or call {BUSINESS_INFO.phoneDisplay} directly during business hours.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap"
              >
                Book Appointment
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/service-area"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-pine border border-hairline-strong bg-canvas hover:bg-surface-muted transition-colors whitespace-nowrap"
              >
                Check Service Area
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
