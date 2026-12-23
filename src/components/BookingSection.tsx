import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Printer,
  Search,
} from 'lucide-react';
import {
  ACCESS_OPTIONS,
  APPOINTMENT_TYPES,
  BUDGET_OPTIONS,
  BUSINESS_INFO,
  CONTACT_METHODS,
  OFF_HOUR_SWEEPING_SLOT,
  REFERRAL_SOURCES,
  SERVICE_ADDONS,
  SERVICES,
  STANDARD_TIME_SLOTS,
  URGENCY_OPTIONS,
} from '../data/business';
import type {
  AvailabilityResponse,
  BookingDraft,
  BookingRecord,
  PropertyType,
  PublicBookingSummary,
} from '../types/booking';
import {
  createBooking,
  downloadBookingICS,
  fetchAvailability,
  formatDisplayDate,
  formatPhoneNumber,
  formatPostalCode,
  getNextWeekdayISO,
  isValidEmail,
  isValidPhone,
  isValidPostalCode,
  lookupBooking,
  STATUS_LABELS,
  toISODate,
} from '../utils/booking';

interface BookingSectionProps {
  preselectedServiceId?: string;
  preselectedCity?: string;
  preselectedBallpark?: string;
  onPreselectionApplied: () => void;
  embeddedPage?: boolean;
}

const DRAFT_STORAGE_KEY = 'breadman_booking_draft_v1';

const STEP_LABELS = [
  { number: 1, title: 'Service & Scope' },
  { number: 2, title: 'Property Details' },
  { number: 3, title: 'Date & Time' },
  { number: 4, title: 'Contact & Review' },
];

const CITY_OPTIONS = ['Napanee', 'Belleville', 'Kingston', 'Bath', 'Selby', 'Shannonville', 'Other Surrounding Area'];

function createInitialDraft(): BookingDraft {
  return {
    propertyType: 'residential',
    primaryServiceId: 'lawn-care',
    addons: [],
    urgency: 'Within 2 Weeks',
    budgetRange: 'Not specified',
    estimatedBallpark: '',
    streetAddress: '',
    city: 'Napanee',
    postalCode: '',
    propertySize: '',
    equipmentAccess: 'Open Driveway (Full Equipment Access)',
    utilityLocateAware: false,
    gateInstructions: '',
    projectDescription: '',
    appointmentType: 'On Site Walkthrough and Estimate',
    preferredDate: getNextWeekdayISO(),
    preferredSlot: '',
    preferredContact: 'Phone Call',
    fullName: '',
    companyName: '',
    phone: '',
    email: '',
    referralSource: 'Google Search or Reviews',
    confirmDetails: false,
  };
}

function loadSavedDraft(): BookingDraft {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return createInitialDraft();
    const parsed = JSON.parse(raw);
    return { ...createInitialDraft(), ...parsed, confirmDetails: false };
  } catch {
    return createInitialDraft();
  }
}

export function BookingSection({
  preselectedServiceId,
  preselectedCity,
  preselectedBallpark,
  onPreselectionApplied,
  embeddedPage = false,
}: BookingSectionProps) {
  const [mode, setMode] = useState<'new' | 'lookup'>('new');
  const [step, setStep] = useState<number>(1);
  const [draft, setDraft] = useState<BookingDraft>(() => loadSavedDraft());
  const [stepError, setStepError] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState('');

  const [lookupRef, setLookupRef] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<PublicBookingSummary | null>(null);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === draft.primaryServiceId) ?? SERVICES[0],
    [draft.primaryServiceId]
  );

  const isCommercialSweeping =
    draft.primaryServiceId === 'lot-sweeping' ||
    (draft.propertyType === 'commercial' && draft.addons.includes('Night or Off Hour Sweeping'));

  useEffect(() => {
    if (!preselectedServiceId && !preselectedCity && !preselectedBallpark) return;
    setMode('new');
    setConfirmedBooking(null);
    setDraft((prev) => {
      const next = { ...prev };
      if (preselectedServiceId) {
        next.primaryServiceId = preselectedServiceId;
        const matched = SERVICES.find((s) => s.id === preselectedServiceId);
        if (matched) {
          next.appointmentType = matched.defaultAppointmentType;
        }
        if (preselectedServiceId === 'lot-sweeping') {
          next.propertyType = 'commercial';
        }
      }
      if (preselectedCity) {
        next.city = preselectedCity;
      }
      if (preselectedBallpark !== undefined && preselectedBallpark !== '') {
        next.estimatedBallpark = preselectedBallpark;
        if (preselectedBallpark.toLowerCase().includes('commercial')) {
          next.propertyType = 'commercial';
        }
      }
      return next;
    });
    setStepError('');
    setStep(1);
    onPreselectionApplied();
  }, [preselectedBallpark, preselectedCity, preselectedServiceId, onPreselectionApplied]);

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota issues
    }
  }, [draft]);

  useEffect(() => {
    if (mode !== 'new' || step !== 3 || !draft.preferredDate) return;
    let active = true;
    setLoadingSlots(true);
    setSlotError('');
    fetchAvailability(draft.preferredDate)
      .then((data) => {
        if (!active) return;
        setAvailability(data);
        setDraft((prev) => {
          const validStandard = data.availableSlots.includes(prev.preferredSlot);
          const validOffHour =
            prev.preferredSlot === OFF_HOUR_SWEEPING_SLOT && data.offHourAvailable && isCommercialSweeping;
          if (!prev.preferredSlot || validStandard || validOffHour) return prev;
          return { ...prev, preferredSlot: '' };
        });
      })
      .catch((err) => {
        if (!active) return;
        setSlotError(err instanceof Error ? err.message : 'Unable to check slot availability.');
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [draft.preferredDate, isCommercialSweeping, mode, step]);

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(year, month, day));
    }
    return cells;
  }, [calendarMonth]);

  const todayISO = toISODate(new Date());

  const updateField = <K extends keyof BookingDraft>(key: K, value: BookingDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (stepError) setStepError('');
  };

  const toggleAddon = (addon: string) => {
    setDraft((prev) => ({
      ...prev,
      addons: prev.addons.includes(addon)
        ? prev.addons.filter((item) => item !== addon)
        : [...prev.addons, addon],
    }));
  };

  const validateStep = (targetStep: number): string => {
    if (targetStep === 1) {
      if (!draft.primaryServiceId) return 'Please choose a primary service.';
      return '';
    }
    if (targetStep === 2) {
      if (draft.streetAddress.trim().length < 4) return 'Please enter your street address.';
      if (!draft.city.trim()) return 'Please select or enter your city or town.';
      if (!isValidPostalCode(draft.postalCode)) {
        return 'Please enter a valid Canadian postal code (for example, K7R 3K8).';
      }
      return '';
    }
    if (targetStep === 3) {
      if (!draft.preferredDate) return 'Please select a preferred appointment date.';
      if (!draft.preferredSlot) return 'Please pick an available arrival time window.';
      return '';
    }
    if (targetStep === 4) {
      if (draft.fullName.trim().length < 2) return 'Please enter your full name.';
      if (!isValidPhone(draft.phone)) return 'Please enter a valid 10-digit phone number.';
      if (!isValidEmail(draft.email)) return 'Please enter a valid email address.';
      if (!draft.confirmDetails) {
        return 'Please confirm that your booking details are accurate before submitting.';
      }
      return '';
    }
    return '';
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError('');
    setStep((prev) => Math.min(4, prev + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateStep(4);
    if (err) {
      setStepError(err);
      return;
    }
    setSubmitting(true);
    setStepError('');
    try {
      const saved = await createBooking({
        ...draft,
        primaryServiceName: selectedService.title,
      });
      setConfirmedBooking(saved);
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (error) {
      setStepError(
        error instanceof Error ? error.message : 'Something went wrong submitting your booking.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!confirmedBooking) return;
    const summary = [
      `Breadman Lawn and Landscape Booking Confirmation`,
      `Reference: ${confirmedBooking.reference}`,
      `Service: ${confirmedBooking.primaryServiceName}`,
      `Type: ${confirmedBooking.appointmentType}`,
      `Date: ${formatDisplayDate(confirmedBooking.preferredDate)}`,
      `Time Window: ${confirmedBooking.preferredSlot}`,
      `Address: ${confirmedBooking.streetAddress}, ${confirmedBooking.city}, ON ${confirmedBooking.postalCode}`,
      `Phone: ${BUSINESS_INFO.phoneDisplay}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2500);
    } catch {
      // Clipboard blocked in some contexts
    }
  };

  const handleStartNew = () => {
    setConfirmedBooking(null);
    setDraft(createInitialDraft());
    setStep(1);
    setStepError('');
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    if (!lookupRef.trim()) {
      setLookupError('Enter your booking reference code (e.g., BMD-2026-1234).');
      return;
    }
    setLookupLoading(true);
    try {
      const found = await lookupBooking(lookupRef.trim());
      setLookupResult(found);
    } catch (error) {
      setLookupError(error instanceof Error ? error.message : 'No matching booking found.');
    } finally {
      setLookupLoading(false);
    }
  };

  const monthHeading = new Intl.DateTimeFormat('en-CA', {
    month: 'long',
    year: 'numeric',
  }).format(calendarMonth);

  return (
    <section id="book" className="bg-surface border-b border-hairline">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
        {!embeddedPage ? (
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-hairline">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-kubota mb-2">Online Appointment Scheduler</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-pine">
                Book an estimate or schedule service in minutes.
              </h2>
              <p className="mt-3 text-base text-ink-muted">
                Complete the four step project form below with your Canadian postal code, property details, and preferred arrival window. Every request is logged directly for Bobby to confirm.
              </p>
            </div>

            <div
              className="inline-flex p-1 bg-surface-muted border border-hairline self-start lg:self-auto"
              role="tablist"
              aria-label="Booking mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'new'}
                onClick={() => setMode('new')}
                className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  mode === 'new' ? 'bg-surface text-pine border border-hairline' : 'text-ink-muted hover:text-pine'
                }`}
              >
                Schedule New
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'lookup'}
                onClick={() => setMode('lookup')}
                className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  mode === 'lookup' ? 'bg-surface text-pine border border-hairline' : 'text-ink-muted hover:text-pine'
                }`}
              >
                Look Up Booking
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-hairline">
            <div
              className="inline-flex p-1 bg-surface-muted border border-hairline"
              role="tablist"
              aria-label="Booking mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'new'}
                onClick={() => setMode('new')}
                className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  mode === 'new' ? 'bg-surface text-pine border border-hairline' : 'text-ink-muted hover:text-pine'
                }`}
              >
                Schedule New
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'lookup'}
                onClick={() => setMode('lookup')}
                className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  mode === 'lookup' ? 'bg-surface text-pine border border-hairline' : 'text-ink-muted hover:text-pine'
                }`}
              >
                Look Up Booking
              </button>
            </div>
            <p className="text-xs text-ink-muted">
              Four step scheduler · Saved directly to Breadman’s live schedule
            </p>
          </div>
        )}

        {mode === 'lookup' ? (
          <div className="mt-10 max-w-2xl bg-canvas border border-hairline p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-pine">
              Check your appointment status
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              Enter your booking reference code (e.g., BMD-2026-1234). For privacy, no personal contact details are displayed here.
            </p>

            <form onSubmit={handleLookup} className="mt-6 space-y-4">
              <div>
                <label htmlFor="lookup-ref" className="block text-sm font-medium text-ink mb-1.5">
                  Booking Reference
                </label>
                <input
                  id="lookup-ref"
                  type="text"
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value.toUpperCase())}
                  placeholder="BMD-2026-0000"
                  className="w-full max-w-sm px-3.5 py-2.5 text-sm font-mono bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                />
              </div>

              {lookupError && (
                <div className="flex items-start gap-2.5 p-3.5 bg-[#fdf2ee] border border-[#e3b19c] text-sm text-[#8a350b]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{lookupError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={lookupLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-pine hover:bg-pine-soft transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                {lookupLoading ? 'Searching...' : 'Find Appointment'}
              </button>
            </form>

            {lookupResult && (
              <div className="mt-6 pt-6 border-t border-hairline space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-ink-muted">Reference</p>
                    <p className="font-mono text-lg font-semibold text-pine">{lookupResult.reference}</p>
                  </div>
                  <span className="font-mono text-xs font-semibold px-3 py-1.5 bg-surface border border-hairline-strong text-pine">
                    Status: {STATUS_LABELS[lookupResult.status]}
                  </span>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-xs text-ink-muted">Service</dt>
                    <dd className="font-medium text-ink mt-0.5">{lookupResult.primaryServiceName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Appointment Type</dt>
                    <dd className="font-medium text-ink mt-0.5">{lookupResult.appointmentType}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Scheduled Date</dt>
                    <dd className="font-medium font-mono text-ink mt-0.5">
                      {formatDisplayDate(lookupResult.preferredDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Arrival Window</dt>
                    <dd className="font-medium font-mono text-ink mt-0.5">{lookupResult.preferredSlot}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Service Town</dt>
                    <dd className="font-medium text-ink mt-0.5">{lookupResult.city}, ON</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Preferred Contact</dt>
                    <dd className="font-medium text-ink mt-0.5">{lookupResult.preferredContact}</dd>
                  </div>
                </dl>

                <p className="pt-3 border-t border-hairline text-xs text-ink-muted">
                  Need to reschedule or cancel this request? Call{' '}
                  <a href={BUSINESS_INFO.phoneHref} className="font-mono text-pine hover:underline">
                    {BUSINESS_INFO.phoneDisplay}
                  </a>{' '}
                  or email{' '}
                  <a href={`mailto:${BUSINESS_INFO.emailPrimary}`} className="font-mono text-pine hover:underline">
                    {BUSINESS_INFO.emailPrimary}
                  </a>{' '}
                  with your reference code.
                </p>
              </div>
            )}
          </div>
        ) : confirmedBooking ? (
          <div className="mt-10 bg-canvas border border-hairline p-6 sm:p-10 print-only-card">
            <div className="max-w-3xl">
              <div className="inline-flex items-center justify-center w-10 h-10 bg-pine text-white mb-5">
                <Check className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-kubota">Request Received</p>
              <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-pine tracking-tight">
                Your appointment request is on the schedule.
              </h3>
              <p className="mt-3 text-sm sm:text-base text-ink-muted leading-relaxed">
                Thank you, {confirmedBooking.fullName}. Bobby Breadman or the team will confirm your walkthrough via {confirmedBooking.preferredContact.toLowerCase()} during business hours ({BUSINESS_INFO.hoursDisplay}).
              </p>

              <div className="mt-8 bg-surface border border-hairline p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-hairline">
                  <div>
                    <p className="text-xs text-ink-muted">Confirmation Reference</p>
                    <p className="font-mono text-2xl font-semibold text-pine tabular-nums">
                      {confirmedBooking.reference}
                    </p>
                  </div>
                  <p className="font-mono text-xs font-semibold text-kubota">
                    Status: {STATUS_LABELS[confirmedBooking.status]}
                  </p>
                </div>

                <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                  <div>
                    <dt className="text-xs text-ink-muted">Primary Service</dt>
                    <dd className="font-medium text-ink mt-0.5">{confirmedBooking.primaryServiceName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Property Type</dt>
                    <dd className="font-medium text-ink mt-0.5 capitalize">{confirmedBooking.propertyType}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Requested Date</dt>
                    <dd className="font-medium font-mono text-ink mt-0.5">
                      {formatDisplayDate(confirmedBooking.preferredDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Preferred Arrival Window</dt>
                    <dd className="font-medium font-mono text-ink mt-0.5">{confirmedBooking.preferredSlot}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Service Address</dt>
                    <dd className="font-medium text-ink mt-0.5">
                      {confirmedBooking.streetAddress}, {confirmedBooking.city}, ON {confirmedBooking.postalCode}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Appointment Type</dt>
                    <dd className="font-medium text-ink mt-0.5">{confirmedBooking.appointmentType}</dd>
                  </div>
                  {confirmedBooking.addons.length > 0 && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-ink-muted">Requested Add-Ons</dt>
                      <dd className="font-medium text-ink mt-0.5">
                        {confirmedBooking.addons.join(' · ')}
                      </dd>
                    </div>
                  )}
                  {confirmedBooking.estimatedBallpark && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-ink-muted">Attached Snow Ballpark</dt>
                      <dd className="font-medium font-mono text-ink mt-0.5">
                        {confirmedBooking.estimatedBallpark}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 no-print">
                <button
                  type="button"
                  onClick={() => downloadBookingICS(confirmedBooking)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Add to Calendar (.ics)
                </button>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-pine bg-surface border border-hairline-strong hover:bg-surface-muted transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  {copiedRef ? 'Copied!' : 'Copy Details'}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-pine bg-surface border border-hairline-strong hover:bg-surface-muted transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print Receipt
                </button>
                <button
                  type="button"
                  onClick={handleStartNew}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-ink-muted hover:text-pine transition-colors whitespace-nowrap cursor-pointer"
                >
                  Schedule Another Appointment
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-8 bg-canvas border border-hairline"
              noValidate
            >
              <div className="border-b border-hairline px-5 sm:px-7 py-4 bg-surface grid grid-cols-2 sm:grid-cols-4 gap-3">
                {STEP_LABELS.map((s) => {
                  const isCurrent = step === s.number;
                  const isDone = step > s.number;
                  return (
                    <button
                      key={s.number}
                      type="button"
                      onClick={() => {
                        if (s.number < step) {
                          setStep(s.number);
                          setStepError('');
                        }
                      }}
                      className={`text-left pb-2 border-b-2 transition-colors ${
                        isCurrent
                          ? 'border-kubota text-pine'
                          : isDone
                          ? 'border-pine text-pine cursor-pointer'
                          : 'border-hairline text-ink-muted cursor-default'
                      }`}
                    >
                      <p className="font-mono text-xs tabular-nums">
                        {isDone ? '✓ ' : `0${s.number}. `}Step
                      </p>
                      <p className="text-xs sm:text-sm font-semibold truncate">{s.title}</p>
                    </button>
                  );
                })}
              </div>

              <div className="p-5 sm:p-8 space-y-6">
                {step === 1 && (
                  <>
                    <div>
                      <p className="text-sm font-semibold text-pine mb-3">Property Type</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {(
                          [
                            { id: 'residential', label: 'Residential', sub: 'Homes, yards & driveways' },
                            { id: 'commercial', label: 'Commercial', sub: 'Plazas, lots & facilities' },
                            { id: 'multi-unit', label: 'Multi-Unit / Rural', sub: 'Acreage & shared lanes' },
                          ] as { id: PropertyType; label: string; sub: string }[]
                        ).map((opt) => {
                          const active = draft.propertyType === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateField('propertyType', opt.id)}
                              className={`text-left p-4 border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-kubota-tint border-kubota text-pine'
                                  : 'bg-surface border-hairline hover:border-hairline-strong text-ink'
                              }`}
                            >
                              <p className="text-sm font-semibold">{opt.label}</p>
                              <p className="text-xs text-ink-muted mt-0.5">{opt.sub}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="primary-service" className="block text-sm font-semibold text-pine mb-2">
                        Primary Service Needed
                      </label>
                      <select
                        id="primary-service"
                        value={draft.primaryServiceId}
                        onChange={(e) => {
                          const id = e.target.value;
                          const matched = SERVICES.find((s) => s.id === id);
                          setDraft((prev) => ({
                            ...prev,
                            primaryServiceId: id,
                            appointmentType: matched ? matched.defaultAppointmentType : prev.appointmentType,
                          }));
                        }}
                        className="w-full px-3.5 py-3 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                      >
                        {SERVICES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.index}. {s.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    {draft.estimatedBallpark && (
                      <div className="p-4 bg-kubota-tint border border-kubota/40 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-medium text-ink-muted">Attached Estimate Helper</p>
                          <p className="text-sm font-mono font-semibold text-pine">
                            {draft.estimatedBallpark}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateField('estimatedBallpark', '')}
                          className="text-xs font-semibold text-kubota hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}

                    <div>
                      <p className="text-sm font-semibold text-pine mb-1">
                        Additional Services / Add-Ons <span className="font-normal text-ink-muted">(optional)</span>
                      </p>
                      <p className="text-xs text-ink-muted mb-3">
                        Select any extra scope you want reviewed during the same visit.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {SERVICE_ADDONS.map((addon) => {
                          const checked = draft.addons.includes(addon);
                          return (
                            <label
                              key={addon}
                              className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm border cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-kubota-tint border-kubota text-pine font-medium'
                                  : 'bg-surface border-hairline text-ink hover:border-hairline-strong'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleAddon(addon)}
                                className="w-4 h-4 accent-kubota shrink-0"
                              />
                              <span>{addon}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="urgency" className="block text-sm font-semibold text-pine mb-2">
                          Target Timeline
                        </label>
                        <select
                          id="urgency"
                          value={draft.urgency}
                          onChange={(e) => updateField('urgency', e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                        >
                          {URGENCY_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="budget" className="block text-sm font-semibold text-pine mb-2">
                          Approximate Budget <span className="font-normal text-ink-muted">(optional)</span>
                        </label>
                        <select
                          id="budget"
                          value={draft.budgetRange}
                          onChange={(e) => updateField('budgetRange', e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                        >
                          <option value="Not specified">Prefer to discuss after walkthrough</option>
                          {BUDGET_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                      <div className="sm:col-span-12">
                        <label htmlFor="street-address" className="block text-sm font-semibold text-pine mb-1.5">
                          Street Address *
                        </label>
                        <input
                          id="street-address"
                          type="text"
                          value={draft.streetAddress}
                          onChange={(e) => updateField('streetAddress', e.target.value)}
                          placeholder="e.g. 25C Snow Road"
                          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-7">
                        <label htmlFor="city" className="block text-sm font-semibold text-pine mb-1.5">
                          City / Town *
                        </label>
                        <select
                          id="city"
                          value={draft.city}
                          onChange={(e) => updateField('city', e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                        >
                          {CITY_OPTIONS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-5">
                        <label htmlFor="postal-code" className="block text-sm font-semibold text-pine mb-1.5">
                          Postal Code (ON) *
                        </label>
                        <input
                          id="postal-code"
                          type="text"
                          value={draft.postalCode}
                          onChange={(e) => updateField('postalCode', formatPostalCode(e.target.value))}
                          placeholder="K7R 3K8"
                          maxLength={7}
                          className="w-full px-3.5 py-2.5 text-sm font-mono bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none uppercase"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="property-size" className="block text-sm font-semibold text-pine mb-1.5">
                          Approximate Area / Lot Size
                        </label>
                        <input
                          id="property-size"
                          type="text"
                          value={draft.propertySize}
                          onChange={(e) => updateField('propertySize', e.target.value)}
                          placeholder="e.g. 1/2 acre, 600 sq ft patio, 30-car lot"
                          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="equipment-access" className="block text-sm font-semibold text-pine mb-1.5">
                          Equipment Access
                        </label>
                        <select
                          id="equipment-access"
                          value={draft.equipmentAccess}
                          onChange={(e) => updateField('equipmentAccess', e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                        >
                          {ACCESS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="gate-notes" className="block text-sm font-semibold text-pine mb-1.5">
                        Gate, Pet, or Parking Instructions <span className="font-normal text-ink-muted">(optional)</span>
                      </label>
                      <input
                        id="gate-notes"
                        type="text"
                        value={draft.gateInstructions}
                        onChange={(e) => updateField('gateInstructions', e.target.value)}
                        placeholder="e.g. Side gate unlocked, dog inside, park along north edge"
                        className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="project-description" className="block text-sm font-semibold text-pine mb-1.5">
                        Project Details &amp; Goals
                      </label>
                      <textarea
                        id="project-description"
                        rows={4}
                        value={draft.projectDescription}
                        onChange={(e) => updateField('projectDescription', e.target.value)}
                        placeholder="Describe what you would like done, such as drainage concerns, patio ideas, snow pile location, sweeping frequency, or target event dates."
                        className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none resize-y"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-sm text-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.utilityLocateAware}
                        onChange={(e) => updateField('utilityLocateAware', e.target.checked)}
                        className="w-4 h-4 mt-0.5 accent-kubota shrink-0"
                      />
                      <span>
                        This project involves digging or excavation (we will coordinate Ontario One Call underground utility locates before excavating).
                      </span>
                    </label>
                  </>
                )}

                {step === 3 && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-surface border border-hairline p-4">
                        <div className="flex items-center justify-between mb-4">
                          <button
                            type="button"
                            onClick={() =>
                              setCalendarMonth(
                                new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                              )
                            }
                            className="p-2 text-ink hover:bg-canvas border border-hairline cursor-pointer"
                            aria-label="Previous month"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <p className="font-display text-sm font-bold text-pine">{monthHeading}</p>
                          <button
                            type="button"
                            onClick={() =>
                              setCalendarMonth(
                                new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                              )
                            }
                            className="p-2 text-ink hover:bg-canvas border border-hairline cursor-pointer"
                            aria-label="Next month"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-7 gap-1 text-center text-xs font-mono text-ink-muted mb-2">
                          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                            <span key={day}>{day}</span>
                          ))}
                        </div>

                        <div className="grid grid-cols-7 gap-1">
                          {calendarDays.map((dateObj, idx) => {
                            if (!dateObj) return <div key={`empty-${idx}`} />;
                            const iso = toISODate(dateObj);
                            const isPast = iso < todayISO;
                            const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;
                            const disabled = isPast || (isWeekend && !isCommercialSweeping);
                            const isSelected = draft.preferredDate === iso;
                            return (
                              <button
                                key={iso}
                                type="button"
                                disabled={disabled}
                                onClick={() => updateField('preferredDate', iso)}
                                className={`h-10 text-xs font-mono tabular-nums transition-colors ${
                                  isSelected
                                    ? 'bg-kubota text-white font-semibold'
                                    : disabled
                                    ? 'text-hairline-strong bg-canvas/50 cursor-not-allowed'
                                    : 'text-ink bg-canvas hover:bg-kubota-tint cursor-pointer'
                                }`}
                              >
                                {dateObj.getDate()}
                              </button>
                            );
                          })}
                        </div>

                        <p className="mt-3 text-xs text-ink-muted">
                          Standard hours: Monday to Friday, 7:00 AM to 5:00 PM. Weekends closed{isCommercialSweeping ? ' (off hour commercial sweeping allowed).' : '.'}
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-semibold text-pine flex items-center gap-2 mb-1">
                            <Clock className="w-4 h-4 text-kubota" />
                            Available Arrival Windows
                          </p>
                          <p className="text-xs text-ink-muted mb-3 font-mono">
                            {formatDisplayDate(draft.preferredDate)}
                          </p>

                          {loadingSlots ? (
                            <p className="text-sm text-ink-muted py-6">Checking live availability...</p>
                          ) : slotError ? (
                            <p className="text-sm text-[#8a350b] py-3">{slotError}</p>
                          ) : (
                            <div className="space-y-2">
                              {STANDARD_TIME_SLOTS.map((slot) => {
                                const isWeekend = availability?.isWeekend ?? false;
                                const isBooked = availability?.bookedSlots.includes(slot) ?? false;
                                const disabled = isWeekend || isBooked;
                                const selected = draft.preferredSlot === slot;
                                return (
                                  <button
                                    key={slot}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => updateField('preferredSlot', slot)}
                                    className={`w-full px-4 py-3 text-left text-sm font-mono flex items-center justify-between border transition-colors ${
                                      selected
                                        ? 'bg-kubota text-white border-kubota font-semibold'
                                        : disabled
                                        ? 'bg-surface-muted text-ink-muted border-hairline cursor-not-allowed line-through'
                                        : 'bg-surface text-ink border-hairline-strong hover:border-kubota cursor-pointer'
                                    }`}
                                  >
                                    <span>{slot}</span>
                                    <span className="text-xs font-sans font-medium">
                                      {selected ? 'Selected' : isWeekend ? 'Closed' : isBooked ? 'Booked' : 'Open'}
                                    </span>
                                  </button>
                                );
                              })}

                              {isCommercialSweeping && (
                                <button
                                  type="button"
                                  onClick={() => updateField('preferredSlot', OFF_HOUR_SWEEPING_SLOT)}
                                  className={`w-full px-4 py-3 text-left text-sm border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                    draft.preferredSlot === OFF_HOUR_SWEEPING_SLOT
                                      ? 'bg-pine text-white border-pine font-semibold'
                                      : 'bg-surface text-pine border-hairline-strong hover:border-pine'
                                  }`}
                                >
                                  <span className="font-medium">{OFF_HOUR_SWEEPING_SLOT}</span>
                                  <span className="text-xs shrink-0">Commercial</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-hairline">
                      <div>
                        <label htmlFor="appointment-type" className="block text-sm font-semibold text-pine mb-1.5">
                          Appointment Type
                        </label>
                        <select
                          id="appointment-type"
                          value={draft.appointmentType}
                          onChange={(e) => updateField('appointmentType', e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                        >
                          {APPOINTMENT_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <p className="block text-sm font-semibold text-pine mb-1.5">
                          Preferred Confirmation Method
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {CONTACT_METHODS.map((method) => (
                            <button
                              key={method}
                              type="button"
                              onClick={() => updateField('preferredContact', method)}
                              className={`py-2.5 px-2 text-xs font-semibold border transition-colors cursor-pointer ${
                                draft.preferredContact === method
                                  ? 'bg-pine text-white border-pine'
                                  : 'bg-surface text-ink border-hairline-strong hover:border-pine'
                              }`}
                            >
                              {method.replace(' Message', '')}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="full-name" className="block text-sm font-semibold text-pine mb-1.5">
                          Full Name *
                        </label>
                        <input
                          id="full-name"
                          type="text"
                          value={draft.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          placeholder="Your full name"
                          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="company-name" className="block text-sm font-semibold text-pine mb-1.5">
                          Company / Organization <span className="font-normal text-ink-muted">(optional)</span>
                        </label>
                        <input
                          id="company-name"
                          type="text"
                          value={draft.companyName}
                          onChange={(e) => updateField('companyName', e.target.value)}
                          placeholder="For commercial accounts"
                          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="phone" className="block text-sm font-semibold text-pine mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          value={draft.phone}
                          onChange={(e) => updateField('phone', formatPhoneNumber(e.target.value))}
                          placeholder="(613) 555-0199"
                          className="w-full px-3.5 py-2.5 text-sm font-mono bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="email" className="block text-sm font-semibold text-pine mb-1.5">
                          Email Address *
                        </label>
                        <input
                          id="email"
                          type="email"
                          value={draft.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          placeholder="you@example.com"
                          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="referral" className="block text-sm font-semibold text-pine mb-1.5">
                        How did you hear about us?
                      </label>
                      <select
                        id="referral"
                        value={draft.referralSource}
                        onChange={(e) => updateField('referralSource', e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-surface border border-hairline-strong text-ink focus:border-kubota focus:outline-none"
                      >
                        {REFERRAL_SOURCES.map((source) => (
                          <option key={source} value={source}>
                            {source}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="bg-surface border border-hairline p-5 space-y-3">
                      <div className="flex items-center justify-between border-b border-hairline pb-2.5">
                        <p className="text-sm font-semibold text-pine">Review Your Appointment</p>
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="text-xs font-semibold text-kubota hover:underline cursor-pointer"
                        >
                          Edit from Step 1
                        </button>
                      </div>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div>
                          <dt className="text-xs text-ink-muted">Service</dt>
                          <dd className="font-medium text-ink">{selectedService.title}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-ink-muted">Property</dt>
                          <dd className="font-medium text-ink capitalize">
                            {draft.propertyType} · {draft.city}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-ink-muted">Address &amp; Postal Code</dt>
                          <dd className="font-medium text-ink">
                            {draft.streetAddress}, {draft.postalCode}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-ink-muted">Date &amp; Arrival Window</dt>
                          <dd className="font-medium font-mono text-ink">
                            {formatDisplayDate(draft.preferredDate)} · {draft.preferredSlot}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <label className="flex items-start gap-2.5 text-sm text-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.confirmDetails}
                        onChange={(e) => updateField('confirmDetails', e.target.checked)}
                        className="w-4 h-4 mt-0.5 accent-kubota shrink-0"
                      />
                      <span>
                        I confirm these property and contact details are accurate and request Breadman Lawn and Landscape to reach out regarding this appointment.
                      </span>
                    </label>
                  </>
                )}

                {stepError && (
                  <div className="flex items-start gap-2.5 p-3.5 bg-[#fdf2ee] border border-[#e3b19c] text-sm text-[#8a350b]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{stepError}</span>
                  </div>
                )}

                <div className="pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setStepError('');
                        setStep((prev) => prev - 1);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-pine bg-surface border border-hairline-strong hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                  ) : (
                    <span className="text-xs text-ink-muted">Step 1 of 4 · Draft saves automatically</span>
                  )}

                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Continue to {STEP_LABELS[step].title}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
                    >
                      <Calendar className="w-4 h-4" />
                      {submitting ? 'Submitting Request...' : 'Confirm Appointment Request'}
                    </button>
                  )}
                </div>
              </div>
            </form>

            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-surface border border-hairline p-6 space-y-4">
                <p className="text-xs font-mono text-ink-muted">LIVE BOOKING SUMMARY</p>
                <div className="pb-4 border-b border-hairline">
                  <p className="font-display text-lg font-bold text-pine">{selectedService.title}</p>
                  <p className="text-xs text-ink-muted mt-1 capitalize">
                    {draft.propertyType} · {draft.urgency}
                  </p>
                </div>

                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-muted">Location</dt>
                    <dd className="font-medium text-ink text-right">
                      {draft.city}
                      {draft.postalCode ? `, ${draft.postalCode}` : ''}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-muted">Date</dt>
                    <dd className="font-mono text-xs font-medium text-ink text-right">
                      {formatDisplayDate(draft.preferredDate)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-muted">Window</dt>
                    <dd className="font-mono text-xs font-medium text-ink text-right">
                      {draft.preferredSlot || 'Select in Step 3'}
                    </dd>
                  </div>
                  {draft.addons.length > 0 && (
                    <div className="pt-2 border-t border-hairline">
                      <dt className="text-xs text-ink-muted mb-1">Add-Ons ({draft.addons.length})</dt>
                      <dd className="text-xs text-ink leading-relaxed">
                        {draft.addons.join(', ')}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="bg-pine text-white border border-pine-border p-6 space-y-3">
                <p className="font-display text-base font-bold">Prefer to speak directly?</p>
                <p className="text-xs leading-relaxed text-[#bac7c0]">
                  Reach {BUSINESS_INFO.owner} during business hours for urgent excavation, snow contracts, or scheduled commercial sweeping.
                </p>
                <div className="pt-2 space-y-1.5 text-sm font-mono">
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    className="block text-[#f3b084] hover:text-white transition-colors"
                  >
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                  <a
                    href={`mailto:${BUSINESS_INFO.emailPrimary}`}
                    className="block text-xs text-[#d6e0da] hover:text-white transition-colors break-all"
                  >
                    {BUSINESS_INFO.emailPrimary}
                  </a>
                </div>
                <p className="pt-2 border-t border-pine-border text-xs text-[#9cb0a5]">
                  {BUSINESS_INFO.address} · {BUSINESS_INFO.hoursDisplay}
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
