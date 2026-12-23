import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SERVICE_AREAS } from '../data/business';

export function ServiceAreaPage() {
  const [selectedAreaId, setSelectedAreaId] = useState<string>('napanee');
  const activeArea = SERVICE_AREAS.find((a) => a.id === selectedAreaId) ?? SERVICE_AREAS[0];

  const targetCityParam =
    activeArea.name === 'Surrounding Areas' ? 'Other Surrounding Area' : activeArea.name;

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Service Area' }]}
        eyebrow="Eastern Ontario Corridor"
        title="Serving Napanee, Belleville, Kingston, Bath, and surrounding towns."
        description="Dispatched from Snow Road in Napanee along Highway 401 and Highway 33. Select any community below to confirm coverage and open the booking form."
        action={{ label: 'Book Your Town', to: `/book?city=${encodeURIComponent(targetCityParam)}` }}
      />

      <section className="bg-canvas border-b border-hairline">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 bg-pine border border-pine-border p-5 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs font-mono text-[#9cb0a5] mb-4">
                <span>EASTERN ONTARIO CORRIDOR</span>
                <span>HIGHWAY 401 AND 33</span>
              </div>

              <svg
                viewBox="0 0 600 320"
                className="w-full h-72 sm:h-80"
                role="img"
                aria-label="Service area corridor connecting Belleville, Napanee, Bath, Kingston, and surrounding rural communities"
              >
                <defs>
                  <pattern id="areaMapGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1f2e27" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width="600" height="320" fill="url(#areaMapGrid)" />
                <path
                  d="M0 245 Q120 225 220 262 T450 250 T600 222 L600 320 L0 320 Z"
                  fill="#182a30"
                  opacity="0.7"
                />
                <text x="315" y="295" textAnchor="middle" fill="#6d8d94" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="2">
                  LAKE ONTARIO SHORELINE
                </text>
                <path
                  d="M 40 185 Q 190 150, 290 156 T 560 184"
                  fill="none"
                  stroke="#536b5f"
                  strokeWidth="3"
                  strokeDasharray="8 5"
                />
                <text x="150" y="146" fill="#8ea398" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  HWY 401
                </text>
                <path
                  d="M 100 182 Q 245 248, 360 238 Q 445 228, 505 186"
                  fill="none"
                  stroke="#3d5247"
                  strokeWidth="2"
                />
                <text x="275" y="254" fill="#7c968b" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  HWY 33
                </text>
                <circle cx="276" cy="154" r="78" fill="#c85a17" fillOpacity="0.08" stroke="#c85a17" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="4 4" />

                {SERVICE_AREAS.map((area) => {
                  const cx = (area.mapX / 100) * 600;
                  const cy = (area.mapY / 100) * 320;
                  const isActive = area.id === selectedAreaId;
                  return (
                    <g
                      key={area.id}
                      onClick={() => setSelectedAreaId(area.id)}
                      className="cursor-pointer"
                    >
                      {isActive && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r="20"
                          fill="#c85a17"
                          fillOpacity="0.22"
                          stroke="#c85a17"
                          strokeWidth="1.5"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={area.primary ? 9 : 7}
                        fill={isActive ? '#c85a17' : '#e6ece8'}
                        stroke="#131c18"
                        strokeWidth="2.5"
                      />
                      <text
                        x={cx}
                        y={cy - 18}
                        textAnchor="middle"
                        fill={isActive ? '#f7cbb0' : '#d5dfd9'}
                        fontSize={area.primary ? '13' : '11.5'}
                        fontWeight={isActive || area.primary ? '600' : '500'}
                        fontFamily="Archivo, sans-serif"
                      >
                        {area.name}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <p className="text-xs text-[#9cb0a5] mt-4">
                Click any community node to inspect local coverage and route scheduling.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between bg-surface border border-hairline">
              <div className="divide-y divide-hairline">
                {SERVICE_AREAS.map((area) => {
                  const isActive = area.id === selectedAreaId;
                  return (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => setSelectedAreaId(area.id)}
                      className={`w-full text-left px-5 py-4 transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                        isActive ? 'bg-kubota-tint text-pine' : 'bg-surface hover:bg-canvas text-ink'
                      }`}
                    >
                      <div>
                        <p className="font-display text-base font-semibold flex items-center gap-2">
                          <MapPin className={`w-4 h-4 shrink-0 ${isActive ? 'text-kubota' : 'text-ink-muted'}`} />
                          {area.name}
                        </p>
                        <p className="text-xs text-ink-muted mt-0.5 pl-6">{area.corridor}</p>
                      </div>
                      {isActive && (
                        <span className="text-xs font-mono font-semibold text-kubota shrink-0">
                          Selected
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="p-6 bg-canvas border-t border-hairline space-y-4">
                <p className="text-sm text-ink leading-relaxed">{activeArea.description}</p>
                <Link
                  to={`/book?city=${encodeURIComponent(targetCityParam)}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap"
                >
                  Schedule in {activeArea.name}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
