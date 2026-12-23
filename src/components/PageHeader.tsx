import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeaderProps {
  breadcrumb: { label: string; to?: string }[];
  eyebrow: string;
  title: string;
  description: string;
  dark?: boolean;
  action?: { label: string; to: string };
}

export function PageHeader({
  breadcrumb,
  eyebrow,
  title,
  description,
  dark = false,
  action,
}: PageHeaderProps) {
  return (
    <section
      className={
        dark
          ? 'bg-pine text-white border-b border-pine-border'
          : 'bg-surface text-pine border-b border-hairline'
      }
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs mb-6">
          <Link
            to="/"
            className={dark ? 'text-[#9cb0a5] hover:text-white' : 'text-ink-muted hover:text-pine'}
          >
            Home
          </Link>
          {breadcrumb.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <ChevronRight className={`w-3.5 h-3.5 ${dark ? 'text-[#52695e]' : 'text-hairline-strong'}`} />
              {item.to ? (
                <Link
                  to={item.to}
                  className={dark ? 'text-[#9cb0a5] hover:text-white' : 'text-ink-muted hover:text-pine'}
                >
                  {item.label}
                </Link>
              ) : (
                <span className={dark ? 'text-white font-medium' : 'text-pine font-medium'}>
                  {item.label}
                </span>
              )}
            </span>
          ))}
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl">
            <p className={`text-sm font-medium mb-3 ${dark ? 'text-[#f3b084]' : 'text-kubota'}`}>
              {eyebrow}
            </p>
            <h1 className="font-display font-bold tracking-tight leading-[1.06] text-[clamp(2rem,3.6vw,3.35rem)]">
              {title}
            </h1>
            <p className={`mt-4 text-base sm:text-lg leading-relaxed max-w-2xl ${dark ? 'text-[#bac7c0]' : 'text-ink-muted'}`}>
              {description}
            </p>
          </div>

          {action && (
            <Link
              to={action.to}
              className="self-start lg:self-end inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap shrink-0"
            >
              {action.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
