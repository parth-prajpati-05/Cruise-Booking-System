import { BookingValidator } from '../src/validators/booking.validator';

describe('Age Criteria & Booking Validator', () => {
  test('Validates booking with 1 adult and 1 child (age 8)', () => {
    const passengers = [{ age: 30 }, { age: 8 }];
    const result = BookingValidator.validatePassengers(passengers);

    expect(result.isValid).toBe(true);
    expect(result.adultCount).toBe(1);
    expect(result.childCount).toBe(1);
    expect(result.error).toBeNull();
  });

  test('Rejects booking with zero adults (only children under 18)', () => {
    const passengers = [{ age: 10 }, { age: 16 }];
    const result = BookingValidator.validatePassengers(passengers);

    expect(result.isValid).toBe(false);
    expect(result.error).toContain('At least 1 adult passenger (age 18+) is required');
  });

  test('Rejects passenger with negative age', () => {
    const passengers = [{ age: 25 }, { age: -5 }];
    const result = BookingValidator.validatePassengers(passengers);

    expect(result.isValid).toBe(false);
    expect(result.error).toContain('is out of valid range');
  });

  test('Rejects passenger with age > 120', () => {
    const passengers = [{ age: 130 }];
    const result = BookingValidator.validatePassengers(passengers);

    expect(result.isValid).toBe(false);
    expect(result.error).toContain('is out of valid range');
  });

  test('Rejects non-integer decimal age', () => {
    const passengers = [{ age: 25.5 }];
    const result = BookingValidator.validatePassengers(passengers);

    expect(result.isValid).toBe(false);
    expect(result.error).toContain('must be a whole integer');
  });

  test('Rejects booking exceeding 6 passengers', () => {
    const passengers = [
      { age: 30 }, { age: 28 }, { age: 10 },
      { age: 8 }, { age: 5 }, { age: 3 }, { age: 1 }
    ];
    const result = BookingValidator.validatePassengers(passengers);

    expect(result.isValid).toBe(false);
    expect(result.error).toContain('exceeds maximum limit of 6 passengers');
  });
});
