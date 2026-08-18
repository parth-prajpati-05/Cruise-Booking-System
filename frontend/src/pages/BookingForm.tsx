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

  const getAgeBandBadge = (age: number) => {
    if (age < 0) return <span className="badge badge-rose">Invalid Age</span>;
    if (age <= 4) return <span className="badge badge-emerald">Child (0-4): FREE 🎁</span>;
    if (age <= 11) return <span className="badge badge-cyan">Child (5-11): 50% OFF ✨</span>;
    if (age <= 17) return <span className="badge badge-cyan">Child (12-17): 75% OFF 🌟</span>;
    return <span className="badge badge-gold">Adult (18+): Full Fare 👤</span>;
  };

  const handleAddPassenger = () => {
    if (passengers.length >= 6) {
      setError('Maximum 6 passengers allowed per booking.');
      return;
    }
    if (passengers.length >= cruise.capacityLeft) {
      setError(`Cannot add passengers. Cruise remaining capacity is ${cruise.capacityLeft}.`);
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
    updated[index].age = Math.max(0, Math.min(120, age));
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

  const handleQuickPromo = (code: string) => {
    setPromoCode(code);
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
      {/* Selected Itinerary Header Card */}
      <div className="card" style={{ marginBottom: '2rem', borderLeft: '5px solid var(--brand-gold)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="cruise-line-tag">{cruise.cruiseLine}</span>
            <h1 style={{ fontSize: '1.8rem', color: '#fff', margin: '0.2rem 0' }}>{cruise.ship}</h1>
            <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.9rem', color: 'var(--text-sub)' }}>
              <span>📍 {cruise.destination}</span>
              <span>🌙 {cruise.nights} Nights</span>
              <span>💵 Adult Base Fare: <strong>${cruise.adultFare.toFixed(2)}</strong></span>
            </div>
          </div>
          <button className="btn btn-secondary" onClick={onBack}>
            ← Change Cruise
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <strong>Validation Alert:</strong> {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Customer Information */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.25rem', color: 'var(--cyan-accent)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>1.</span> Lead Customer Contact Details
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="input-group">
              <label className="input-label">Full Name *</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Alexander Wright"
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
                placeholder="e.g. alexander@example.com"
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                required
              />
            </div>
          </div>
        </div>

        {/* Passenger Information & Add-ons */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h3 style={{ color: 'var(--cyan-accent)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>2.</span> Passengers & Add-on Services
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)' }}>
                Maximum 6 passengers total. At least 1 adult (18+) required.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleAddPassenger}
              disabled={passengers.length >= 6 || passengers.length >= cruise.capacityLeft}
            >
              + Add Passenger ({passengers.length}/6)
            </button>
          </div>

          {passengers.map((passenger, idx) => (
            <div
              key={idx}
              style={{
                background: 'rgba(3, 7, 18, 0.5)',
                border: '1px solid var(--border-glass)',
                borderRadius: '16px',
                padding: '1.25rem',
                marginBottom: '1.25rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <strong style={{ color: '#fff', fontSize: '1.05rem' }}>Passenger {idx + 1}</strong>
                  {getAgeBandBadge(passenger.age)}
                </div>
                {passengers.length > 1 && (
                  <button
                    type="button"
                    style={{ background: 'none', border: 'none', color: 'var(--rose-accent)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
                    onClick={() => handleRemovePassenger(idx)}
                  >
                    Remove
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '2rem', alignItems: 'center' }}>
                <div>
                  <label className="input-label">Age (Years)</label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    className="input-field"
                    style={{ width: '100%', fontSize: '1.1rem', fontWeight: 700 }}
                    value={passenger.age}
                    onChange={(e) => handleAgeChange(idx, parseInt(e.target.value) || 0)}
                  />
                </div>

                <div>
                  <label className="input-label" style={{ marginBottom: '0.6rem', display: 'block' }}>
                    Select Optional Add-ons
                  </label>
                  <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontSize: '0.88rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.6rem 1rem', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
                      <input
                        type="checkbox"
                        checked={!!passenger.services?.insurance}
                        onChange={() => handleServiceToggle(idx, 'insurance')}
                      />
                      🛡️ Insurance ($80 flat)
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontSize: '0.88rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.6rem 1rem', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
                      <input
                        type="checkbox"
                        checked={!!passenger.services?.wifi}
                        onChange={() => handleServiceToggle(idx, 'wifi')}
                      />
                      📡 Starlink Wi-Fi (${15 * cruise.nights} for {cruise.nights} nts)
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontSize: '0.88rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.6rem 1rem', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
                      <input
                        type="checkbox"
                        checked={!!passenger.services?.shoreExcursion}
                        onChange={() => handleServiceToggle(idx, 'shoreExcursion')}
                      />
                      🏝️ VIP Excursion ($120 flat)
                    </label>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Promotional Code Card */}
        <div className="card" style={{ marginBottom: '2.5rem' }}>
          <h3 style={{ marginBottom: '0.6rem', color: 'var(--cyan-accent)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>3.</span> Promotional Discount Code
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', marginBottom: '1rem' }}>
            Enter a promo code or click a test tag below to apply:
          </p>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div className="input-group" style={{ marginBottom: 0, width: '280px' }}>
              <input
                type="text"
                className="input-field"
                placeholder="Enter promo code"
                style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Quick Test Tags:</span>
            <button type="button" className="badge badge-emerald" style={{ cursor: 'pointer' }} onClick={() => handleQuickPromo('SUMMER10')}>
              SUMMER10 (10% Off)
            </button>
            <button type="button" className="badge badge-gold" style={{ cursor: 'pointer' }} onClick={() => handleQuickPromo('FIRST150')}>
              FIRST150 ($150 Off)
            </button>
            <button type="button" className="badge badge-cyan" style={{ cursor: 'pointer' }} onClick={() => handleQuickPromo('CREW25')}>
              CREW25 (25% Off)
            </button>
            <button type="button" className="badge badge-rose" style={{ cursor: 'pointer' }} onClick={() => handleQuickPromo('WINTER5')}>
              WINTER5 (Expired Test)
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button type="button" className="btn btn-secondary" onClick={onBack}>
            ← Back
          </button>
          <button type="submit" className="btn btn-gold">
            Calculate Itemized Quote →
          </button>
        </div>
      </form>
    </div>
  );
};
