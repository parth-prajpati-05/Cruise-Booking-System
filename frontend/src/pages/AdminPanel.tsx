import React, { useEffect, useState } from 'react';
import {
  fetchAdminConfigRules,
  updateAdminTaxRate,
  updateCruiseCapacity,
  fetchAllBookingsAdmin,
  fetchCruises,
  CruiseData,
} from '../api/client';

export const AdminPanel: React.FC = () => {
  const [configData, setConfigData] = useState<any | null>(null);
  const [cruises, setCruises] = useState<CruiseData[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [newTaxRate, setNewTaxRate] = useState<number>(12.0);
  const [selectedCruiseId, setSelectedCruiseId] = useState<string>('');
  const [newCapacity, setNewCapacity] = useState<number>(10);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [rules, cruiseList, bookingList] = await Promise.all([
        fetchAdminConfigRules(),
        fetchCruises(),
        fetchAllBookingsAdmin(),
      ]);

      setConfigData(rules);
      setNewTaxRate(rules.taxRate);
      setCruises(cruiseList);
      if (cruiseList.length > 0) {
        setSelectedCruiseId(cruiseList[0].id);
        setNewCapacity(cruiseList[0].capacityLeft);
      }
      setBookings(bookingList);
    } catch (err: any) {
      setError(err.message || 'Failed to load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTax = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      setSuccessMsg(null);
      const res = await updateAdminTaxRate(Number(newTaxRate));
      setSuccessMsg(res.message);
      await loadAdminData();
    } catch (err: any) {
      setError(err.message || 'Failed to update tax rate.');
    }
  };

  const handleUpdateCapacity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCruiseId) return;
    try {
      setError(null);
      setSuccessMsg(null);
      const res = await updateCruiseCapacity(selectedCruiseId, Number(newCapacity));
      setSuccessMsg(res.message);
      await loadAdminData();
    } catch (err: any) {
      setError(err.message || 'Failed to update cruise capacity.');
    }
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: '2rem', borderLeft: '5px solid var(--brand-gold)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span className="badge badge-gold">🛠️ Section 7 Stretch Goal</span>
            <h1 style={{ fontSize: '2rem', color: '#fff', margin: '0.3rem 0' }}>
              System Administration & Dynamic Rule Manager
            </h1>
            <p style={{ color: 'var(--text-sub)' }}>
              Manage database-driven pricing rules, tax rates, promo codes, and cruise capacities in real-time.
            </p>
          </div>
          <button className="btn btn-secondary" onClick={loadAdminData}>
            🔄 Refresh Data
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="alert alert-success">
          <strong>Success:</strong> {successMsg}
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          <strong>Admin Error:</strong> {error}
        </div>
      )}

      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--cyan-accent)' }}>Loading dynamic configuration database rules...</p>
        </div>
      )}

      {!loading && configData && (
        <div>
          {/* Controls Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            {/* Update Global Tax Rate */}
            <div className="card">
              <h3 style={{ color: 'var(--cyan-accent)', marginBottom: '1rem' }}>
                1. Update Global Sales Tax Rate (Requirement #10)
              </h3>
              <form onSubmit={handleUpdateTax} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div className="input-group" style={{ marginBottom: 0, flex: 1 }}>
                  <label className="input-label">Tax Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    className="input-field"
                    value={newTaxRate}
                    onChange={(e) => setNewTaxRate(parseFloat(e.target.value) || 0)}
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  Save Tax Rate
                </button>
              </form>
            </div>

            {/* Update Cruise Capacity */}
            <div className="card">
              <h3 style={{ color: 'var(--cyan-accent)', marginBottom: '1rem' }}>
                2. Update Cruise Remaining Capacity
              </h3>
              <form onSubmit={handleUpdateCapacity} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div className="input-group" style={{ marginBottom: 0, flex: 1 }}>
                  <label className="input-label">Select Cruise</label>
                  <select
                    className="input-field"
                    value={selectedCruiseId}
                    onChange={(e) => {
                      setSelectedCruiseId(e.target.value);
                      const found = cruises.find((c) => c.id === e.target.value);
                      if (found) setNewCapacity(found.capacityLeft);
                    }}
                  >
                    {cruises.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.ship} ({c.capacityLeft} Left)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="input-group" style={{ marginBottom: 0, width: '110px' }}>
                  <label className="input-label">New Capacity</label>
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    value={newCapacity}
                    onChange={(e) => setNewCapacity(parseInt(e.target.value) || 0)}
                  />
                </div>
                <button type="submit" className="btn btn-gold">
                  Update Seats
                </button>
              </form>
            </div>
          </div>

          {/* Dynamic DB Rules Overview */}
          <div className="card" style={{ marginBottom: '2rem' }}>
            <h3 style={{ color: 'var(--cyan-accent)', marginBottom: '1rem' }}>
              Dynamic Database Configuration Rules (Stored in DB)
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem' }}>
              <div>
                <h4 style={{ color: 'var(--brand-gold)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Age Band Rules</h4>
                <ul style={{ listStyle: 'none', fontSize: '0.85rem', color: 'var(--text-sub)' }}>
                  {configData.ageBands.map((a: any) => (
                    <li key={a.id} style={{ marginBottom: '0.3rem' }}>
                      • Ages {a.minAge}–{a.maxAge}: <strong>{a.farePercentage}% Fare</strong>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 style={{ color: 'var(--brand-gold)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Group Discount Tiers</h4>
                <ul style={{ listStyle: 'none', fontSize: '0.85rem', color: 'var(--text-sub)' }}>
                  {configData.discountTiers.map((d: any) => (
                    <li key={d.id} style={{ marginBottom: '0.3rem' }}>
                      • {d.minPassengers}–{d.maxPassengers} Passengers: <strong>{d.discountPercent}% Discount</strong>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 style={{ color: 'var(--brand-gold)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Add-on Service Rates</h4>
                <ul style={{ listStyle: 'none', fontSize: '0.85rem', color: 'var(--text-sub)' }}>
                  {configData.servicePrices.map((s: any) => (
                    <li key={s.id} style={{ marginBottom: '0.3rem' }}>
                      • {s.serviceName}: <strong>${s.price.toFixed(2)}</strong> ({s.unit})
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* All Bookings Table */}
          <div className="card">
            <h3 style={{ color: 'var(--cyan-accent)', marginBottom: '1rem' }}>
              Confirmed Orders Database Log ({bookings.length})
            </h3>
            {bookings.length === 0 ? (
              <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>No bookings confirmed yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="breakdown-table">
                  <thead>
                    <tr>
                      <th>Reference Code</th>
                      <th>Cruise / Ship</th>
                      <th>Customer Email</th>
                      <th>Guests</th>
                      <th>Gross Fare</th>
                      <th>Discount</th>
                      <th>Tax</th>
                      <th>Charged Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td><strong style={{ color: 'var(--cyan-accent)' }}>{b.bookingReference}</strong></td>
                        <td>{b.cruise?.ship}</td>
                        <td>{b.customer?.email}</td>
                        <td>{b.passengerCount} Total</td>
                        <td>${b.baseFareTotal.toFixed(2)}</td>
                        <td>-${(b.groupDiscountAmount + b.promoDiscountAmount).toFixed(2)}</td>
                        <td>+${b.taxAmount.toFixed(2)} ({b.taxRate}%)</td>
                        <td><strong style={{ color: 'var(--emerald-accent)' }}>${b.grandTotal.toFixed(2)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
