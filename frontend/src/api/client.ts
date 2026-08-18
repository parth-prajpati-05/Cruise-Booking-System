const API_BASE = '/api';

export interface CruiseData {
  id: string;
  cruiseLine: string;
  ship: string;
  destination: string;
  nights: number;
  adultFare: number;
  capacityLeft: number;
}

export interface CreateCustomCruiseInput {
  cruiseLine: string;
  ship: string;
  destination: string;
  nights: number;
  adultFare: number;
  capacityLeft: number;
}

export interface PassengerInputData {
  age: number;
  services?: {
    insurance?: boolean;
    wifi?: boolean;
    shoreExcursion?: boolean;
  };
}

export interface CustomerInputData {
  fullName: string;
  email: string;
}

export interface ItemizedQuoteData {
  passengerCount: number;
  adultCount: number;
  childCount: number;
  grossCruiseFare: number;
  groupDiscountPercent: number;
  groupDiscountAmount: number;
  cruiseFareAfterGroupDiscount: number;
  promoValidation: {
    isValid: boolean;
    promoCode: string | null;
    discountType: string | null;
    discountValue: number;
    appliedAmount: number;
    rejectionReason: string | null;
  };
  netCruiseFare: number;
  optionalServicesTotal: {
    insuranceTotal: number;
    wifiTotal: number;
    shoreExcursionTotal: number;
    grandServicesTotal: number;
  };
  subtotalBeforeTax: number;
  taxRatePercent: number;
  taxAmount: number;
  grandTotal: number;
  passengerBreakdown: {
    passengerIndex: number;
    age: number;
    ageBandLabel: string;
    farePercentage: number;
    baseFare: number;
    insuranceCost: number;
    wifiCost: number;
    shoreExcursionCost: number;
    servicesTotal: number;
  }[];
}

export async function fetchCruises(): Promise<CruiseData[]> {
  const res = await fetch(`${API_BASE}/cruises`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch cruises.');
  return data.data;
}

export async function createCustomCruise(input: CreateCustomCruiseInput): Promise<CruiseData> {
  const res = await fetch(`${API_BASE}/cruises/custom`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to create custom cruise specification.');
  return data.data;
}

export async function requestQuote(
  cruiseId: string,
  passengers: PassengerInputData[],
  promoCode?: string,
  customerEmail?: string
): Promise<{ cruise: CruiseData; quote: ItemizedQuoteData }> {
  const res = await fetch(`${API_BASE}/quote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cruiseId, passengers, promoCode, customerEmail }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to calculate quote.');
  return data.data;
}

export async function submitBooking(
  cruiseId: string,
  customer: CustomerInputData,
  passengers: PassengerInputData[],
  promoCode?: string
): Promise<{
  bookingReference: string;
  grandTotal: number;
  cruise: { cruiseLine: string; ship: string; destination: string; nights: number };
  customer: { fullName: string; email: string };
  breakdown: ItemizedQuoteData;
}> {
  const res = await fetch(`${API_BASE}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cruiseId, customer, passengers, promoCode }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to confirm booking.');
  return data.data;
}

export async function fetchBookingByReference(reference: string): Promise<any> {
  const res = await fetch(`${API_BASE}/bookings/${reference.trim()}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Booking reference not found.');
  return data.data;
}

/* Admin API Helpers */

export async function fetchAdminConfigRules(): Promise<any> {
  const res = await fetch(`${API_BASE}/admin/rules`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch admin config rules.');
  return data.data;
}

export async function updateAdminTaxRate(taxRate: number): Promise<any> {
  const res = await fetch(`${API_BASE}/admin/rules/tax`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ taxRate }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to update tax rate.');
  return data;
}

export async function updateCruiseCapacity(cruiseId: string, capacityLeft: number): Promise<any> {
  const res = await fetch(`${API_BASE}/admin/cruises/${cruiseId}/capacity`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ capacityLeft }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to update cruise capacity.');
  return data;
}

export async function fetchAllBookingsAdmin(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/admin/bookings`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch bookings list.');
  return data.data;
}
