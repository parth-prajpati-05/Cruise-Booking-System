import React, { useState } from 'react';
import { CruiseData, PassengerInputData, CustomerInputData } from '../api/client';

interface BookingFormProps {
  cruise: CruiseData;
  onBack: () => void;
  onSubmit: (data: {
    customer: CustomerInputData;
    passengers: PassengerInputData[];
    promoCode?: string;
  }) => void;
}

export const BookingForm: React.FC<BookingFormProps> = ({ cruise, onBack, onSubmit }) => {
  const [customer, setCustomer] = useState<CustomerInputData>({
    fullName: '',
    email: '',
  });

  const [passengers, setPassengers] = useState<PassengerInputData[]>([
    { age: 30, services: { insurance: false, wifi: false, shoreExcursion: false } },
  ]);

  const [promoCode, setPromoCode] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const getAgeBandLabel = (age: number) => {
    if (age < 0) return 'Invalid';
    if (age <= 4) return 'Child (0-4): Free (0%)';
    if (age <= 11) return 'Child (5-11): 50% Fare';
    if (age <= 17) return 'Child (12-17): 75% Fare';
    return 'Adult (18+): Full Fare (100%)';
  };

  const handleAddPassenger = () => {
    if (passengers.length >= 6) {
      setError('Maximum 6 passengers allowed per booking.');
      return;
    }
    if (passengers.length >= cruise.capacityLeft) {
      setError(`Cannot add more passengers. Cruise remaining capacity is ${cruise.capacityLeft}.`);
      return;
    }
    setError(null);
    setPassengers([
      ...passengers,
      { age: 25, services: { insurance: false, wifi: false, shoreExcursion: false } },
    ]);
  };

  const handleRemovePassenger = (index: number) => {
    if (passengers.length <= 1) {
      setError('At least 1 passenger is required.');
      return;
    }
    setError(null);
    const updated = [...passengers];
    updated.splice(index, 1);
    setPassengers(updated);
  };

  const handleAgeChange = (index: number, age: number) => {
    const updated = [...passengers];
    updated[index].age = age;
    setPassengers(updated);
  };

  const handleServiceToggle = (
    index: number,
    service: 'insurance' | 'wifi' | 'shoreExcursion'
  ) => {
    const updated = [...passengers];
    const currentServices = updated[index].services || {};
    updated[index].services = {
      ...currentServices,
      [service]: !currentServices[service],
    };
    setPassengers(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customer.fullName.trim()) {
      setError('Customer Full Name is required.');
      return;
    }

    if (!customer.email.trim() || !customer.email.includes('@')) {
      setError('Valid Customer Email address is required.');
      return;
    }

    const adultCount = passengers.filter((p) => p.age >= 18).length;
    if (adultCount < 1) {
      setError('At least 1 adult passenger (age 18+) is required for every booking.');
      return;
    }

    if (passengers.length > cruise.capacityLeft) {
      setError(`Selected passenger count (${passengers.length}) exceeds remaining cruise capacity (${cruise.capacityLeft}).`);
      return;
    }

    onSubmit({
      customer,
      passengers,
      promoCode: promoCode.trim() || undefined,
    });
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span className="cruise-line">{cruise.cruiseLine}</span>
            <h1 style={{ fontSize: '1.6rem', color: 'var(--text-primary)' }}>{cruise.ship}</h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              {cruise.destination} • {cruise.nights} Nights • Adult Fare: ${cruise.adultFare.toFixed(2)}
            </p>
          </div>
          <button className="btn btn-secondary" onClick={onBack}>
            ← Select Different Cruise
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <strong>Validation Error:</strong> {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Customer Information */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--accent-cyan)' }}>1. Lead Customer Contact Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label className="input-label">Full Name *</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. John Doe"
                value={customer.fullName}
                onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                required
              />
            </div>
            <div className="input-group">
              <label className="input-label">Email Address *</label>
              <input
                type="email"
                className="input-field"
                placeholder="e.g. john.doe@example.com"
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                required
              />
            </div>
          </div>
        </div>

        {/* Passenger Information & Add-ons */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ color: 'var(--accent-cyan)' }}>2. Passengers & Optional Services</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Maximum 6 passengers total. At least 1 adult (18+) required.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleAddPassenger}
              disabled={passengers.length >= 6 || passengers.length >= cruise.capacityLeft}
            >
              + Add Passenger
            </button>
          </div>

          {passengers.map((passenger, idx) => (
            <div
              key={idx}
              style={{
                background: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                marginBottom: '1rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <strong style={{ color: 'var(--text-primary)' }}>Passenger {idx + 1}</strong>
                {passengers.length > 1 && (
                  <button
                    type="button"
                    style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', fontSize: '0.85rem' }}
                    onClick={() => handleRemovePassenger(idx)}
                  >
                    Remove
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: '1.5rem', alignItems: 'center' }}>
                <div>
                  <label className="input-label">Age (Years)</label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    className="input-field"
                    style={{ width: '100%' }}
                    value={passenger.age}
                    onChange={(e) => handleAgeChange(idx, parseInt(e.target.value) || 0)}
                  />
                  <span className="badge badge-cyan" style={{ marginTop: '0.5rem', display: 'inline-block' }}>
                    {getAgeBandLabel(passenger.age)}
                  </span>
                </div>

                <div>
                  <label className="input-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Optional Services</label>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                      <input
                        type="checkbox"
                        checked={!!passenger.services?.insurance}
                        onChange={() => handleServiceToggle(idx, 'insurance')}
                      />
                      Insurance ($80 flat)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                      <input
                        type="checkbox"
                        checked={!!passenger.services?.wifi}
                        onChange={() => handleServiceToggle(idx, 'wifi')}
                      />
                      Wi-Fi (${15 * cruise.nights} for {cruise.nights} nights)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                      <input
                        type="checkbox"
                        checked={!!passenger.services?.shoreExcursion}
                        onChange={() => handleServiceToggle(idx, 'shoreExcursion')}
                      />
                      Shore Excursion ($120 flat)
                    </label>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Promo Code Input */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '0.5rem', color: 'var(--accent-cyan)' }}>3. Promotional Code</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Have a promo code? (e.g. <strong>SUMMER10</strong>, <strong>FIRST150</strong>, <strong>CREW25</strong>, <strong>WINTER5</strong>)
          </p>
          <div className="input-group" style={{ maxWidth: '300px' }}>
            <input
              type="text"
              className="input-field"
              placeholder="Enter code"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button type="button" className="btn btn-secondary" onClick={onBack}>
            Back
          </button>
          <button type="submit" className="btn btn-primary">
            Calculate Itemized Quote →
          </button>
        </div>
      </form>
    </div>
  );
};
