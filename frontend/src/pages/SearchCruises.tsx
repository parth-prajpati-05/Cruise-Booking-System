import React, { useEffect, useState } from 'react';
import { CruiseData, fetchCruises } from '../api/client';

interface SearchCruisesProps {
  onSelectCruise: (cruise: CruiseData) => void;
}

export const SearchCruises: React.FC<SearchCruisesProps> = ({ onSelectCruise }) => {
  const [cruises, setCruises] = useState<CruiseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterDestination, setFilterDestination] = useState<string>('ALL');

  useEffect(() => {
    loadCruises();
  }, []);

  const loadCruises = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchCruises();
      setCruises(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load cruises');
    } finally {
      setLoading(false);
    }
  };

  const destinations = ['ALL', ...Array.from(new Set(cruises.map((c) => c.destination)))];

  const filteredCruises = filterDestination === 'ALL'
    ? cruises
    : cruises.filter((c) => c.destination === filterDestination);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--text-primary)' }}>Available Cruise Holidays</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Select your itinerary to proceed with passenger age bands and add-ons</p>
        </div>
        <div className="input-group" style={{ marginBottom: 0, minWidth: '220px' }}>
          <label className="input-label">Filter Destination</label>
          <select
            className="input-field"
            value={filterDestination}
            onChange={(e) => setFilterDestination(e.target.value)}
          >
            {destinations.map((d) => (
              <option key={d} value={d}>
                {d === 'ALL' ? 'All Destinations' : d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--accent-cyan)' }}>Loading available cruise itineraries...</p>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && !error && (
        <div className="cruise-grid">
          {filteredCruises.map((cruise) => {
            const isSoldOut = cruise.capacityLeft <= 0;

            return (
              <div key={cruise.id} className="card cruise-card">
                <div>
                  <div className="cruise-header">
                    <div>
                      <div className="cruise-line">{cruise.cruiseLine}</div>
                      <h2 className="cruise-title">{cruise.ship}</h2>
                    </div>
                    {isSoldOut ? (
                      <span className="badge badge-rose">Sold Out (0 Left)</span>
                    ) : (
                      <span className="badge badge-emerald">{cruise.capacityLeft} Left</span>
                    )}
                  </div>

                  <div className="cruise-details">
                    <div>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>DESTINATION</span>
                      <strong style={{ color: 'var(--text-primary)' }}>{cruise.destination}</strong>
                    </div>
                    <div>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>DURATION</span>
                      <strong style={{ color: 'var(--text-primary)' }}>{cruise.nights} Nights</strong>
                    </div>
                  </div>
                </div>

                <div className="cruise-price-row">
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ADULT BASE FARE</span>
                    <div className="price-val">${cruise.adultFare.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                  </div>
                  <button
                    className={`btn ${isSoldOut ? 'btn-secondary' : 'btn-primary'}`}
                    disabled={isSoldOut}
                    onClick={() => onSelectCruise(cruise)}
                  >
                    {isSoldOut ? 'Unavailable' : 'Configure Booking →'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
