export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type PropertyType = 'residential' | 'commercial' | 'multi-unit';

export type ServiceCategory =
  | 'all'
  | 'lawn'
  | 'hardscape'
  | 'excavation'
  | 'commercial';

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  category: Exclude<ServiceCategory, 'all'>;
  categoryLabel: string;
  divisionLabel: string;
  title: string;
  shortTitle: string;
  summary: string;
  longDescription: string;
  included: string[];
  processSteps: { title: string; detail: string }[];
  equipmentIds: string[];
  seasonalNote: string;
  note: string;
  defaultAppointmentType: string;
  faqs: ServiceFaq[];
}

export interface FleetItem {
  id: string;
  name: string;
  category: string;
  role: string;
  iconKey:
    | 'tractor'
    | 'excavator'
    | 'skidsteer'
    | 'loader'
    | 'backhoe'
    | 'truck'
    | 'dumptruck'
    | 'plow';
}

export interface ServiceAreaItem {
  id: string;
  name: string;
  corridor: string;
  description: string;
  mapX: number;
  mapY: number;
  primary?: boolean;
}

export interface BookingRecord {
  id: string;
  reference: string;
  createdAt: string;
  updatedAt: string;
  status: BookingStatus;
  propertyType: PropertyType;
  primaryServiceId: string;
  primaryServiceName: string;
  addons: string[];
  urgency: string;
  budgetRange: string;
  estimatedBallpark: string;
  streetAddress: string;
  city: string;
  postalCode: string;
  propertySize: string;
  equipmentAccess: string;
  utilityLocateAware: boolean;
  gateInstructions: string;
  projectDescription: string;
  appointmentType: string;
  preferredDate: string;
  preferredSlot: string;
  slotDocId?: string;
  preferredContact: string;
  fullName: string;
  companyName: string;
  phone: string;
  email: string;
  referralSource: string;
  assignedCrew: string;
  ownerNotes: string;
}

export interface PublicBookingSummary {
  reference: string;
  status: BookingStatus;
  primaryServiceName: string;
  propertyType: PropertyType;
  city: string;
  preferredDate: string;
  preferredSlot: string;
  appointmentType: string;
  preferredContact: string;
  estimatedBallpark: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingDraft {
  propertyType: PropertyType;
  primaryServiceId: string;
  addons: string[];
  urgency: string;
  budgetRange: string;
  estimatedBallpark: string;
  streetAddress: string;
  city: string;
  postalCode: string;
  propertySize: string;
  equipmentAccess: string;
  utilityLocateAware: boolean;
  gateInstructions: string;
  projectDescription: string;
  appointmentType: string;
  preferredDate: string;
  preferredSlot: string;
  preferredContact: string;
  fullName: string;
  companyName: string;
  phone: string;
  email: string;
  referralSource: string;
  confirmDetails: boolean;
}

export interface AvailabilityResponse {
  date: string;
  isWeekend: boolean;
  bookedSlots: string[];
  availableSlots: string[];
  offHourAvailable: boolean;
}
