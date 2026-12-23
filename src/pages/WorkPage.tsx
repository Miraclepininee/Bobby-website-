import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Star } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import {
  BUSINESS_INFO,
  COMMUNITY_ITEMS,
  VERIFIED_HIGHLIGHTS,
} from '../data/business';

export function WorkPage() {
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Our Work' }]}
        eyebrow="Verified Feedback and Local Roots"
        title="Five star workmanship backed by honest communication."
        description="Every highlight below comes directly from real feedback across Google listings, BBB records, and local community sponsorships in the Napanee area."
        action={{ label: 'Book Your Project', to: '/book' }}
      />

      <section className="bg-canvas border-b border-hairline">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-surface border border-hairline p-6">
              <Star className="w-5 h-5 text-kubota mb-3" />
              <p className="font-mono text-2xl font-semibold text-pine tabular-nums">
                {BUSINESS_INFO.googleRating} / 5.0
              </p>
              <p className="text-sm font-medium text-ink mt-1">Google Rating</p>
              <p className="text-xs text-ink-muted mt-0.5">{BUSINESS_INFO.googleReviewsNote}</p>
            </div>

            <div className="bg-surface border border-hairline p-6">
              <ShieldCheck className="w-5 h-5 text-kubota mb-3" />
              <p className="font-mono text-2xl font-semibold text-pine tabular-nums">
                BBB {BUSINESS_INFO.bbbRating}
              </p>
              <p className="text-sm font-medium text-ink mt-1">Zero complaints in 3 years</p>
              <p className="text-xs text-ink-muted mt-0.5">{BUSINESS_INFO.bbbNote}</p>
            </div>

            <div className="bg-surface border border-hairline p-6">
              <p className="font-mono text-2xl font-semibold text-pine tabular-nums mt-8">
                {BUSINESS_INFO.instagramFollowers}
              </p>
              <p className="text-sm font-medium text-ink mt-1">Instagram followers</p>
              <p className="text-xs text-ink-muted mt-0.5">{BUSINESS_INFO.instagramHandle}</p>
            </div>

            <div className="bg-surface border border-hairline p-6">
              <p className="font-mono text-2xl font-semibold text-pine tabular-nums mt-8">
                {BUSINESS_INFO.facebookFollowers}
              </p>
              <p className="text-sm font-medium text-ink mt-1">Facebook followers</p>
              <p className="text-xs text-ink-muted mt-0.5">Local updates and projects</p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-pine mb-6">
              Project and Review Highlights
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {VERIFIED_HIGHLIGHTS.map((item) => (
                <article
                  key={item.id}
                  className="bg-surface border border-hairline p-7 flex flex-col justify-between gap-6"
                >
                  <div>
                    <p className="text-xs font-mono text-kubota mb-2">{item.source}</p>
                    <h3 className="font-display text-xl font-bold text-pine">{item.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                      {item.summary}
                    </p>
                  </div>
                  <p className="pt-4 border-t border-hairline text-xs font-medium text-ink">
                    {item.tags}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="bg-pine text-white border border-pine-border p-8 sm:p-10">
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-mono text-[#f3b084] mb-2">COMMUNITY SUPPORT</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Investing back into the neighbours we serve.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {COMMUNITY_ITEMS.map((item) => (
                <div key={item.id} className="bg-pine-soft border border-pine-border p-6">
                  <p className="text-xs font-mono text-[#f3b084]">{item.date}</p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#bac7c0] leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-hairline p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-pine">
                Follow our recent work on social media
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                See active builds, lawn edges, and winter clearing updates at {BUSINESS_INFO.instagramHandle}.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={BUSINESS_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-pine border border-hairline-strong bg-canvas hover:bg-surface-muted transition-colors whitespace-nowrap"
              >
                Visit Instagram
              </a>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap"
              >
                Book Estimate
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
