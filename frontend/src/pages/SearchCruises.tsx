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
  const [searchTerm, setSearchTerm] = useState<string>('');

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

  const filteredCruises = cruises.filter((c) => {
    const matchesDest = filterDestination === 'ALL' || c.destination === filterDestination;
    const matchesSearch =
      c.ship.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.cruiseLine.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.destination.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDest && matchesSearch;
  });

  return (
    <div>
      {/* Luxury Hero Banner */}
      <div
        className="card"
        style={{
          padding: '3rem 2.5rem',
          marginBottom: '2.5rem',
          background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.25) 0%, rgba(15, 23, 42, 0.95) 100%)',
          border: '1px solid var(--border-cyan)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ maxWidth: '650px', position: 'relative', zIndex: 2 }}>
          <span className="badge badge-gold" style={{ marginBottom: '1rem' }}>
            🚢 Explore 2026 Voyages
          </span>
          <h1 style={{ fontSize: '2.8rem', lineHeight: 1.15, marginBottom: '1rem', color: '#fff' }}>
            Discover Extraordinary Ocean Journeys
          </h1>
          <p style={{ color: 'var(--text-sub)', fontSize: '1.05rem', marginBottom: '1.5rem' }}>
            Experience world-class hospitality, gourmet dining, and breathtaking destinations aboard our flagship cruise liners.
          </p>
        </div>

        {/* Filter Controls */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 240px',
            gap: '1.25rem',
            marginTop: '2rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--border-glass)',
          }}
        >
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Search Ship or Cruise Line</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Wonder of the Seas, Celebrity..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Destination Filter</label>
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
      </div>

      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div style={{ fontSize: '1.2rem', color: 'var(--cyan-accent)', fontWeight: 600 }}>
            ⚡ Loading luxury cruise itineraries...
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          <strong>System Error:</strong> {error}
        </div>
      )}

      {!loading && !error && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.4rem', color: '#fff' }}>
              Available Itineraries ({filteredCruises.length})
            </h2>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-sub)' }}>
              Prices shown in USD per adult passenger
            </span>
          </div>

          <div className="cruise-grid">
            {filteredCruises.map((cruise) => {
              const isSoldOut = cruise.capacityLeft <= 0;

              return (
                <div key={cruise.id} className="card cruise-card">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <div>
                        <div className="cruise-line-tag">{cruise.cruiseLine}</div>
                        <h3 style={{ fontSize: '1.35rem', color: '#fff', marginTop: '0.2rem' }}>{cruise.ship}</h3>
                      </div>
                      {isSoldOut ? (
                        <span className="badge badge-rose">Sold Out</span>
                      ) : (
                        <span className="badge badge-emerald">Available ({cruise.capacityLeft} Seats)</span>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '1rem',
                        background: 'rgba(3, 7, 18, 0.4)',
                        padding: '1rem',
                        borderRadius: '14px',
                        margin: '1.2rem 0',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    >
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>DESTINATION</span>
                        <strong style={{ color: '#fff', fontSize: '0.95rem' }}>🌴 {cruise.destination}</strong>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>DURATION</span>
                        <strong style={{ color: '#fff', fontSize: '0.95rem' }}>🌙 {cruise.nights} Nights</strong>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-end',
                      borderTop: '1px solid var(--border-glass)',
                      paddingTop: '1.25rem',
                      marginTop: '0.5rem',
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', textTransform: 'uppercase' }}>ADULT FARE FROM</span>
                      <div className="price-val">${cruise.adultFare.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                    </div>

                    <button
                      className={`btn ${isSoldOut ? 'btn-secondary' : 'btn-primary'}`}
                      disabled={isSoldOut}
                      onClick={() => onSelectCruise(cruise)}
                    >
                      {isSoldOut ? 'Sold Out' : 'Configure Booking →'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
