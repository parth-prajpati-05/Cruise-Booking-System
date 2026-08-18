export interface PassengerValidationInput {
  age: any;
  services?: any;
}

export class BookingValidator {
  /**
   * Validates passenger list according to age criteria rules:
   * - Age must be a valid non-negative integer between 0 and 120.
   * - At least 1 adult (age 18+) is required per booking.
   * - Maximum 6 passengers per booking.
   */
  static validatePassengers(passengers: PassengerValidationInput[]): {
    isValid: boolean;
    adultCount: number;
    childCount: number;
    error: string | null;
  } {
    if (!passengers || !Array.isArray(passengers) || passengers.length === 0) {
      return {
        isValid: false,
        adultCount: 0,
        childCount: 0,
        error: 'Booking must contain at least 1 passenger.',
      };
    }

    if (passengers.length > 6) {
      return {
        isValid: false,
        adultCount: 0,
        childCount: 0,
        error: 'Booking exceeds maximum limit of 6 passengers per booking.',
      };
    }

    let adultCount = 0;
    let childCount = 0;

    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (p.age === undefined || p.age === null || typeof p.age !== 'number' || isNaN(p.age)) {
        return {
          isValid: false,
          adultCount: 0,
          childCount: 0,
          error: `Passenger #${i + 1} has an invalid age specification. Age must be a valid number.`,
        };
      }

      if (!Number.isInteger(p.age)) {
        return {
          isValid: false,
          adultCount: 0,
          childCount: 0,
          error: `Passenger #${i + 1} age (${p.age}) must be a whole integer.`,
        };
      }

      if (p.age < 0 || p.age > 120) {
        return {
          isValid: false,
          adultCount: 0,
          childCount: 0,
          error: `Passenger #${i + 1} age (${p.age}) is out of valid range (0 to 120 years).`,
        };
      }

      if (p.age >= 18) {
        adultCount++;
      } else {
        childCount++;
      }
    }

    if (adultCount < 1) {
      return {
        isValid: false,
        adultCount,
        childCount,
        error: 'At least 1 adult passenger (age 18+) is required on every booking.',
      };
    }

    return {
      isValid: true,
      adultCount,
      childCount,
      error: null,
    };
  }
}
