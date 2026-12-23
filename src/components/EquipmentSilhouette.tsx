import type { FleetItem } from '../types/booking';

export function EquipmentSilhouette({
  type,
  tone = 'dark',
}: {
  type: FleetItem['iconKey'];
  tone?: 'dark' | 'light';
}) {
  const stroke = '#c85a17';
  const body = tone === 'dark' ? '#b9c9c0' : '#4a5a52';

  return (
    <svg viewBox="0 0 88 44" className="w-20 h-10 shrink-0" aria-hidden="true">
      {type === 'tractor' && (
        <g fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="24" cy="30" r="10" stroke={body} />
          <circle cx="24" cy="30" r="4" stroke={stroke} />
          <circle cx="64" cy="33" r="7" stroke={body} />
          <path d="M26 20 L34 10 L50 10 L50 24 L64 26" stroke={stroke} />
          <path d="M16 24 L52 24" stroke={body} />
          <line x1="60" y1="16" x2="60" y2="26" stroke={body} />
        </g>
      )}
      {type === 'excavator' && (
        <g fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="14" y="30" width="32" height="8" rx="4" stroke={body} />
          <path d="M18 30 L18 16 L36 16 L40 24 L40 30" stroke={stroke} />
          <path d="M38 22 L58 8 L70 20 L68 30 L76 34" stroke={body} />
        </g>
      )}
      {type === 'skidsteer' && (
        <g fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="26" cy="32" r="6" stroke={body} />
          <circle cx="48" cy="32" r="6" stroke={body} />
          <path d="M22 26 L26 12 L46 12 L52 26" stroke={stroke} />
          <path d="M40 18 L68 28 L74 22 L74 34 L62 34" stroke={body} />
        </g>
      )}
      {type === 'loader' && (
        <g fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="24" cy="32" r="7" stroke={body} />
          <circle cx="52" cy="32" r="7" stroke={body} />
          <path d="M14 26 L24 20 L34 10 L48 10 L50 24" stroke={body} />
          <path d="M46 20 L68 22 L76 14 L78 34 L64 34" stroke={stroke} />
        </g>
      )}
      {type === 'backhoe' && (
        <g fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="32" cy="32" r="8" stroke={body} />
          <circle cx="58" cy="34" r="6" stroke={body} />
          <path d="M28 24 L32 12 L48 12 L52 26 L62 28" stroke={body} />
          <path d="M22 26 L12 10 L6 24" stroke={stroke} />
          <path d="M64 28 L78 30 L80 22" stroke={stroke} />
        </g>
      )}
      {type === 'truck' && (
        <g fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="24" cy="32" r="6" stroke={body} />
          <circle cx="64" cy="32" r="6" stroke={body} />
          <path d="M12 30 L12 22 L38 22 L44 12 L62 12 L68 22 L76 22 L76 30" stroke={body} />
          <line x1="12" y1="22" x2="40" y2="22" stroke={stroke} />
        </g>
      )}
      {type === 'dumptruck' && (
        <g fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="22" cy="32" r="6" stroke={body} />
          <circle cx="36" cy="32" r="6" stroke={body} />
          <circle cx="66" cy="32" r="6" stroke={body} />
          <path d="M12 26 L16 10 L48 14 L46 26 Z" stroke={stroke} />
          <path d="M52 28 L52 14 L68 14 L74 22 L74 28" stroke={body} />
        </g>
      )}
      {type === 'plow' && (
        <g fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="28" cy="32" r="6" stroke={body} />
          <circle cx="54" cy="32" r="6" stroke={body} />
          <path d="M18 28 L22 14 L42 14 L48 22 L62 22" stroke={body} />
          <path d="M68 14 Q78 24 68 38 L62 38" stroke={stroke} />
          <line x1="62" y1="26" x2="72" y2="26" stroke={stroke} />
        </g>
      )}
    </svg>
  );
}
