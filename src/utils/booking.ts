import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { OFF_HOUR_SWEEPING_SLOT, STANDARD_TIME_SLOTS } from '../data/business';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AvailabilityResponse,
  BookingDraft,
  BookingRecord,
  BookingStatus,
  PublicBookingSummary,
} from '../types/booking';

export const POSTAL_CODE_REGEX = /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d$/i;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const REF_REGEX = /^BMD-\d{4}-\d{4}$/;

export function formatPhoneNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function formatPostalCode(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (cleaned.length <= 3) return cleaned;
  return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
}

export function isValidPhone(phone: string): boolean {
  return phone.replace(/\D/g, '').length === 10;
}

export function isValidPostalCode(postal: string): boolean {
  return POSTAL_CODE_REGEX.test(postal.trim());
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return 'Not selected';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-CA', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function getNextWeekdayISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  return toISODate(d);
}

export function toISODate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function isWeekendDate(dateStr: string): boolean {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return false;
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return day === 0 || day === 6;
}

function clampStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function generateReference(): string {
  const year = new Date().getFullYear();
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  const fourDigits = 1000 + (array[0] % 9000);
  return `BMD-${year}-${fourDigits}`;
}

function buildSlotDocId(date: string, slot: string): string {
  if (slot === OFF_HOUR_SWEEPING_SLOT) return '';
  const idx = STANDARD_TIME_SLOTS.indexOf(slot);
  if (idx === -1) return '';
  return `${date}_slot_${idx}`;
}

function timestampToISO(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function parseSlotStartEnd(slot: string): { startHour: number; endHour: number } {
  if (slot.includes('7:00 AM')) return { startHour: 7, endHour: 9 };
  if (slot.includes('9:00 AM')) return { startHour: 9, endHour: 11 };
  if (slot.includes('11:00 AM')) return { startHour: 11, endHour: 13 };
  if (slot.includes('1:00 PM')) return { startHour: 13, endHour: 15 };
  if (slot.includes('3:00 PM')) return { startHour: 15, endHour: 17 };
  return { startHour: 20, endHour: 22 };
}

function escapeICS(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function downloadBookingICS(booking: BookingRecord): void {
  const [y, m, d] = booking.preferredDate.split('-').map(Number);
  const { startHour, endHour } = parseSlotStartEnd(booking.preferredSlot);
  const pad = (n: number) => String(n).padStart(2, '0');
  const dtStart = `${y}${pad(m)}${pad(d)}T${pad(startHour)}0000`;
  const dtEnd = `${y}${pad(m)}${pad(d)}T${pad(endHour)}0000`;
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Breadman Lawn and Landscape//Booking System//EN',
    'BEGIN:VEVENT',
    `UID:${booking.reference}@breadmanlandscapes.com`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeICS(`Breadman Lawn and Landscape: ${booking.primaryServiceName}`)}`,
    `LOCATION:${escapeICS(`${booking.streetAddress}, ${booking.city}, ON ${booking.postalCode}`)}`,
    `DESCRIPTION:${escapeICS(
      `Booking Reference: ${booking.reference}\nType: ${booking.appointmentType}\nContact: Bobby Breadman (613-848-5324)\nPreferred Slot: ${booking.preferredSlot}`
    )}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `breadman-${booking.reference.toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportBookingsCSV(bookings: BookingRecord[]): void {
  const headers = [
    'Reference',
    'Status',
    'Created At',
    'Preferred Date',
    'Time Slot',
    'Property Type',
    'Service',
    'Add-Ons',
    'Appointment Type',
    'Full Name',
    'Company',
    'Phone',
    'Email',
    'Street Address',
    'City',
    'Postal Code',
    'Property Size',
    'Equipment Access',
    'Urgency',
    'Budget',
    'Snow Ballpark',
    'Assigned Crew',
    'Gate Instructions',
    'Project Description',
    'Owner Notes',
  ];

  const escapeCSV = (value: string) => `"${(value ?? '').replace(/"/g, '""')}"`;
  const rows = bookings.map((b) =>
    [
      b.reference,
      b.status,
      b.createdAt,
      b.preferredDate,
      b.preferredSlot,
      b.propertyType,
      b.primaryServiceName,
      b.addons.join('; '),
      b.appointmentType,
      b.fullName,
      b.companyName,
      b.phone,
      b.email,
      b.streetAddress,
      b.city,
      b.postalCode,
      b.propertySize,
      b.equipmentAccess,
      b.urgency,
      b.budgetRange,
      b.estimatedBallpark,
      b.assignedCrew,
      b.gateInstructions,
      b.projectDescription,
      b.ownerNotes,
    ]
      .map(escapeCSV)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `breadman-bookings-${toISODate(new Date())}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function fetchAvailability(date: string): Promise<AvailabilityResponse> {
  const path = 'availability';
  try {
    const q = query(collection(db, path), where('date', '==', date), limit(20));
    const snap = await getDocs(q);
    const bookedSlots = snap.docs
      .map((d) => d.data().slot)
      .filter((s): s is string => typeof s === 'string');

    const weekend = isWeekendDate(date);
    const availableSlots = weekend
      ? []
      : STANDARD_TIME_SLOTS.filter((slot) => !bookedSlots.includes(slot));

    return {
      date,
      isWeekend: weekend,
      bookedSlots,
      availableSlots,
      offHourAvailable: !bookedSlots.includes(OFF_HOUR_SWEEPING_SLOT),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createBooking(
  payload: BookingDraft & { primaryServiceName: string }
): Promise<BookingRecord> {
  const reference = generateReference();
  const normalizedPostal = formatPostalCode(payload.postalCode);
  if (!isValidPostalCode(normalizedPostal)) {
    throw new Error('Please enter a valid Canadian postal code (for example, K7R 3K8).');
  }

  const slotDocId = buildSlotDocId(payload.preferredDate, payload.preferredSlot);
  const addons = payload.addons.slice(0, 10).map((a) => clampStr(a, 80));

  const bookingPayload = {
    reference,
    status: 'pending' as BookingStatus,
    propertyType: payload.propertyType,
    primaryServiceId: clampStr(payload.primaryServiceId, 64),
    primaryServiceName: clampStr(payload.primaryServiceName, 120),
    addons,
    urgency: clampStr(payload.urgency || 'Flexible', 60),
    budgetRange: clampStr(payload.budgetRange || 'Not specified', 60),
    estimatedBallpark: clampStr(payload.estimatedBallpark || '', 120),
    streetAddress: clampStr(payload.streetAddress, 180),
    city: clampStr(payload.city, 80),
    postalCode: normalizedPostal,
    propertySize: clampStr(payload.propertySize || '', 80),
    equipmentAccess: clampStr(payload.equipmentAccess || 'Unsure', 80),
    utilityLocateAware: Boolean(payload.utilityLocateAware),
    gateInstructions: clampStr(payload.gateInstructions || '', 300),
    projectDescription: clampStr(payload.projectDescription || '', 1500),
    appointmentType: clampStr(payload.appointmentType || 'On Site Walkthrough and Estimate', 80),
    preferredDate: clampStr(payload.preferredDate, 10),
    preferredSlot: clampStr(payload.preferredSlot, 80),
    slotDocId,
    preferredContact: clampStr(payload.preferredContact || 'Phone Call', 40),
    fullName: clampStr(payload.fullName, 120),
    companyName: clampStr(payload.companyName || '', 120),
    phone: clampStr(payload.phone, 40),
    email: clampStr(payload.email, 140),
    referralSource: clampStr(payload.referralSource || 'Not specified', 80),
    assignedCrew: '',
    ownerNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const publicStatusPayload = {
    reference,
    status: 'pending' as BookingStatus,
    primaryServiceName: bookingPayload.primaryServiceName,
    propertyType: bookingPayload.propertyType,
    city: bookingPayload.city,
    preferredDate: bookingPayload.preferredDate,
    preferredSlot: bookingPayload.preferredSlot,
    appointmentType: bookingPayload.appointmentType,
    preferredContact: bookingPayload.preferredContact,
    estimatedBallpark: bookingPayload.estimatedBallpark,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'bookings', reference), bookingPayload);
  batch.set(doc(db, 'booking_status', reference), publicStatusPayload);

  if (slotDocId) {
    batch.set(doc(db, 'availability', slotDocId), {
      date: bookingPayload.preferredDate,
      slot: bookingPayload.preferredSlot,
      reference,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.toLowerCase().includes('already exists')
    ) {
      throw new Error('That time window was just booked. Please pick another open slot.');
    }
    handleFirestoreError(error, OperationType.WRITE, `bookings/${reference}`);
  }

  const nowISO = new Date().toISOString();
  return {
    ...bookingPayload,
    id: reference,
    createdAt: nowISO,
    updatedAt: nowISO,
  };
}

export async function lookupBooking(ref: string): Promise<PublicBookingSummary> {
  const normalized = ref.trim().toUpperCase();
  if (!REF_REGEX.test(normalized)) {
    throw new Error('Enter a valid booking reference (format: BMD-2026-1234).');
  }
  const path = `booking_status/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'booking_status', normalized));
    if (!snap.exists()) {
      throw new Error('No booking found matching that reference code.');
    }
    const d = snap.data();
    return {
      reference: d.reference,
      status: d.status,
      primaryServiceName: d.primaryServiceName,
      propertyType: d.propertyType,
      city: d.city,
      preferredDate: d.preferredDate,
      preferredSlot: d.preferredSlot,
      appointmentType: d.appointmentType,
      preferredContact: d.preferredContact,
      estimatedBallpark: d.estimatedBallpark || '',
      createdAt: timestampToISO(d.createdAt),
      updatedAt: timestampToISO(d.updatedAt),
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('No booking found')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAllBookings(): Promise<BookingRecord[]> {
  const path = 'bookings';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      orderBy(documentId()),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        reference: d.reference,
        createdAt: timestampToISO(d.createdAt),
        updatedAt: timestampToISO(d.updatedAt),
        status: d.status,
        propertyType: d.propertyType,
        primaryServiceId: d.primaryServiceId,
        primaryServiceName: d.primaryServiceName,
        addons: Array.isArray(d.addons) ? d.addons : [],
        urgency: d.urgency || '',
        budgetRange: d.budgetRange || '',
        estimatedBallpark: d.estimatedBallpark || '',
        streetAddress: d.streetAddress || '',
        city: d.city || '',
        postalCode: d.postalCode || '',
        propertySize: d.propertySize || '',
        equipmentAccess: d.equipmentAccess || '',
        utilityLocateAware: Boolean(d.utilityLocateAware),
        gateInstructions: d.gateInstructions || '',
        projectDescription: d.projectDescription || '',
        appointmentType: d.appointmentType || '',
        preferredDate: d.preferredDate || '',
        preferredSlot: d.preferredSlot || '',
        slotDocId: d.slotDocId || '',
        preferredContact: d.preferredContact || '',
        fullName: d.fullName || '',
        companyName: d.companyName || '',
        phone: d.phone || '',
        email: d.email || '',
        referralSource: d.referralSource || '',
        assignedCrew: d.assignedCrew || '',
        ownerNotes: d.ownerNotes || '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateBooking(
  booking: BookingRecord,
  patch: {
    status: BookingStatus;
    assignedCrew: string;
    ownerNotes: string;
  }
): Promise<BookingRecord> {
  const path = `bookings/${booking.reference}`;
  const batch = writeBatch(db);
  const nextCrew = clampStr(patch.assignedCrew, 100);
  const nextNotes = clampStr(patch.ownerNotes, 1000);

  batch.update(doc(db, 'bookings', booking.reference), {
    status: patch.status,
    assignedCrew: nextCrew,
    ownerNotes: nextNotes,
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'booking_status', booking.reference), {
    status: patch.status,
    updatedAt: serverTimestamp(),
  });

  if (patch.status === 'cancelled' && booking.slotDocId) {
    batch.delete(doc(db, 'availability', booking.slotDocId));
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  return {
    ...booking,
    status: patch.status,
    assignedCrew: nextCrew,
    ownerNotes: nextNotes,
    updatedAt: new Date().toISOString(),
  };
}

export async function deleteBooking(booking: BookingRecord): Promise<void> {
  const path = `bookings/${booking.reference}`;
  const batch = writeBatch(db);
  batch.delete(doc(db, 'bookings', booking.reference));
  batch.delete(doc(db, 'booking_status', booking.reference));
  if (booking.slotDocId) {
    batch.delete(doc(db, 'availability', booking.slotDocId));
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Pending Review',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
