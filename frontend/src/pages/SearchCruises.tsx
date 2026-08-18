import React, { useEffect, useState } from 'react';
import { CruiseData, fetchCruises, createCustomCruise } from '../api/client';

interface SearchCruisesProps {
  onSelectCruise: (cruise: CruiseData) => void;
}

export const SearchCruises: React.FC<SearchCruisesProps> = ({ onSelectCruise }) => {
  const [cruises, setCruises] = useState<CruiseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterDestination, setFilterDestination] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Custom Cruise Modal State
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [creatingCustom, setCreatingCustom] = useState(false);
  const [customForm, setCustomForm] = useState({
    cruiseLine: 'Odysseus Custom Voyage',
    ship: 'Starlight Odyssey',
    destination: 'Greek Islands & Aegean Sea',
    nights: 7,
    adultFare: 1250,
    capacityLeft: 10,
  });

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

  const handleCreateCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreatingCustom(true);
      setError(null);
      const created = await createCustomCruise({
        cruiseLine: customForm.cruiseLine,
        ship: customForm.ship,
        destination: customForm.destination,
        nights: Number(customForm.nights),
        adultFare: Number(customForm.adultFare),
        capacityLeft: Number(customForm.capacityLeft),
      });

      setShowCustomModal(false);
      // Automatically select created cruise for booking
      onSelectCruise(created);
    } catch (err: any) {
      setError(err.message || 'Failed to create custom cruise itinerary.');
    } finally {
      setCreatingCustom(false);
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', zIndex: 2, position: 'relative' }}>
          <div style={{ maxWidth: '650px' }}>
            <span className="badge badge-gold" style={{ marginBottom: '1rem' }}>
              🚢 Explore 2026 Voyages & Custom Itineraries
            </span>
            <h1 style={{ fontSize: '2.8rem', lineHeight: 1.15, marginBottom: '1rem', color: '#fff' }}>
              Discover Extraordinary Ocean Journeys
            </h1>
            <p style={{ color: 'var(--text-sub)', fontSize: '1.05rem' }}>
              Select a pre-designed itinerary or build a custom cruise specification tailored to your exact journey requirements.
            </p>
          </div>

          <div>
            <button
              className="btn btn-gold"
              style={{ padding: '1rem 1.75rem', fontSize: '1rem', boxShadow: '0 0 30px var(--brand-gold-glow)' }}
              onClick={() => setShowCustomModal(true)}
            >
              ✨ Create Custom Itinerary Specification
            </button>
          </div>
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

      {/* Custom Cruise Modal */}
      {showCustomModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(3, 7, 18, 0.85)',
            backdropFilter: 'blur(12px)',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <div className="card" style={{ maxWidth: '600px', width: '100%', border: '2px solid var(--brand-gold)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ color: '#fff', fontSize: '1.6rem' }}>Custom Cruise Specification</h2>
              <button
                style={{ background: 'none', border: 'none', color: 'var(--text-sub)', fontSize: '1.5rem', cursor: 'pointer' }}
                onClick={() => setShowCustomModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCustomSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Cruise Line Name *</label>
                  <input
                    type="text"
                    className="input-field"
                    value={customForm.cruiseLine}
                    onChange={(e) => setCustomForm({ ...customForm, cruiseLine: e.target.value })}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Ship Name *</label>
                  <input
                    type="text"
                    className="input-field"
                    value={customForm.ship}
                    onChange={(e) => setCustomForm({ ...customForm, ship: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Destination *</label>
                  <input
                    type="text"
                    className="input-field"
                    value={customForm.destination}
                    onChange={(e) => setCustomForm({ ...customForm, destination: e.target.value })}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Nights Duration *</label>
                  <input
                    type="number"
                    min="1"
                    className="input-field"
                    value={customForm.nights}
                    onChange={(e) => setCustomForm({ ...customForm, nights: parseInt(e.target.value) || 1 })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="input-group">
                  <label className="input-label">Adult Base Fare ($) *</label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    className="input-field"
                    value={customForm.adultFare}
                    onChange={(e) => setCustomForm({ ...customForm, adultFare: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Available Capacity Seats *</label>
                  <input
                    type="number"
                    min="1"
                    className="input-field"
                    value={customForm.capacityLeft}
                    onChange={(e) => setCustomForm({ ...customForm, capacityLeft: parseInt(e.target.value) || 1 })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCustomModal(false)}
                  disabled={creatingCustom}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold" disabled={creatingCustom}>
                  {creatingCustom ? 'Creating Specification...' : 'Create & Proceed to Booking →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div style={{ fontSize: '1.2rem', color: 'var(--cyan-accent)', fontWeight: 600 }}>
            ⚡ Loading luxury cruise itineraries...
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          <strong>System Alert:</strong> {error}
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
