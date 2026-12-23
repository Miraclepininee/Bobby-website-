import { Link } from 'react-router-dom';
import { BUSINESS_INFO } from '../data/business';

export function Footer() {
  return (
    <footer className="bg-pine text-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-pine-border">
          <div className="md:col-span-4 space-y-3">
            <Link to="/" className="font-display text-xl font-bold tracking-tight text-white">
              {BUSINESS_INFO.brandName}
            </Link>
            <p className="text-sm text-[#bac7c0] max-w-sm leading-relaxed">
              {BUSINESS_INFO.sloganPrimary}. {BUSINESS_INFO.sloganSecondary}. Also listed as {BUSINESS_INFO.alternateName}. Serving Napanee, Belleville, Kingston, Bath, and surrounding areas.
            </p>
            <p className="pt-2 text-xs text-[#9cb0a5]">
              Instagram {BUSINESS_INFO.instagramHandle} ({BUSINESS_INFO.instagramFollowers}) · Facebook ({BUSINESS_INFO.facebookFollowers})
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm text-[#d2dcd6]">
            <p className="text-xs font-mono text-[#9cb0a5] mb-3">DIVISIONS</p>
            <nav className="flex flex-col gap-2">
              <Link to="/services/lawn-care" className="hover:text-white transition-colors">Lawn Care</Link>
              <Link to="/services/interlock-hardscape" className="hover:text-white transition-colors">Interlock and Stone</Link>
              <Link to="/services/excavation-grading" className="hover:text-white transition-colors">Excavation and Grading</Link>
              <Link to="/services/lot-sweeping" className="hover:text-white transition-colors">Commercial Lot Sweeping</Link>
              <Link to="/snow" className="hover:text-white transition-colors">Snow and Ice Management</Link>
            </nav>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm text-[#d2dcd6]">
            <p className="text-xs font-mono text-[#9cb0a5] mb-3">COMPANY</p>
            <nav className="flex flex-col gap-2">
              <Link to="/fleet" className="hover:text-white transition-colors">Equipment Fleet</Link>
              <Link to="/work" className="hover:text-white transition-colors">Our Work</Link>
              <Link to="/service-area" className="hover:text-white transition-colors">Service Area</Link>
              <Link to="/about" className="hover:text-white transition-colors">About Bobby</Link>
              <Link to="/book" className="hover:text-white transition-colors">Book Estimate</Link>
            </nav>
          </div>

          <div className="md:col-span-3 space-y-2 text-sm text-[#d2dcd6]">
            <p className="text-xs font-mono text-[#9cb0a5] mb-3">CONTACT AND DISPATCH</p>
            <p>{BUSINESS_INFO.address}</p>
            <p>{BUSINESS_INFO.hoursDisplay}</p>
            <p className="pt-1 font-mono">
              <a href={BUSINESS_INFO.phoneHref} className="hover:text-[#f3b084] transition-colors">
                {BUSINESS_INFO.phoneDisplay}
              </a>
            </p>
            <p className="font-mono text-xs">
              <a href={`mailto:${BUSINESS_INFO.emailPrimary}`} className="hover:text-[#f3b084] transition-colors">
                {BUSINESS_INFO.emailPrimary}
              </a>
            </p>
            <p className="font-mono text-xs">
              <a href={`mailto:${BUSINESS_INFO.emailSecondary}`} className="hover:text-[#f3b084] transition-colors">
                {BUSINESS_INFO.emailSecondary}
              </a>
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#9cb0a5]">
          <p>
            © {new Date().getFullYear()} {BUSINESS_INFO.brandName}. All rights reserved.
          </p>
          <Link
            to="/owner"
            className="self-start sm:self-auto text-[#d2dcd6] hover:text-white underline underline-offset-4 transition-colors"
          >
            Owner Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
