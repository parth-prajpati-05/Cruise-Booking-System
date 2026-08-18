import React, { useState } from 'react';
import { fetchBookingByReference } from '../api/client';

interface ConfirmationProps {
  bookingData: any;
  onReset: () => void;
}

export const Confirmation: React.FC<ConfirmationProps> = ({ bookingData, onReset }) => {
  const [lookupRef, setLookupRef] = useState('');
  const [retrievedBooking, setRetrievedBooking] = useState<any | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  const activeBooking = retrievedBooking || bookingData;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupRef.trim()) return;

    try {
      setSearching(true);
      setLookupError(null);
      const data = await fetchBookingByReference(lookupRef.trim());
      setRetrievedBooking(data);
    } catch (err: any) {
      setLookupError(err.message || 'Reference not found.');
    } finally {
      setSearching(false);
    }
  };

  const snapshot = activeBooking.pricingSnapshot || activeBooking.breakdown || activeBooking;
  const itemized = snapshot.itemizedQuote || activeBooking.breakdown;

  return (
    <div>
      {/* Reference Lookup Bar */}
      <div className="card" style={{ marginBottom: '2rem', padding: '1.25rem' }}>
        <form onSubmit={handleLookup} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
            Lookup Existing Reference:
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g. CRZ-2026-X89K2P"
            value={lookupRef}
            onChange={(e) => setLookupRef(e.target.value.toUpperCase())}
            style={{ textTransform: 'uppercase', maxWidth: '260px' }}
          />
          <button type="submit" className="btn btn-secondary" disabled={searching}>
            {searching ? 'Searching...' : 'Retrieve Booking'}
          </button>
          {retrievedBooking && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setRetrievedBooking(null);
                setLookupRef('');
              }}
            >
              Back to Current Confirmation
            </button>
          )}
        </form>
        {lookupError && (
          <div style={{ color: 'var(--accent-rose)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
            {lookupError}
          </div>
        )}
      </div>

      {/* Confirmation Hero Card */}
      <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem', marginBottom: '2rem', border: '1px solid var(--accent-emerald)' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto', fontSize: '2rem' }}>
          ✓
        </div>
        <span className="badge badge-emerald" style={{ marginBottom: '1rem' }}>RESERVATION CONFIRMED</span>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
          Booking Confirmed & Capacity Locked
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          Your cruise reservation has been successfully booked. Please save your reference code below.
        </p>

        <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '2px dashed var(--accent-cyan)', padding: '1.25rem 2rem', borderRadius: 'var(--radius-md)', display: 'inline-block' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>CUSTOMER REFERENCE CODE</span>
          <strong style={{ fontSize: '2.2rem', color: 'var(--accent-cyan)', letterSpacing: '0.1em' }}>
            {activeBooking.bookingReference}
          </strong>
        </div>
      </div>

      {/* Booking Snapshot Breakdown */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '1rem' }}>Persisted Historical Snapshot Details</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div>
            <p><strong>Ship:</strong> {activeBooking.cruise?.ship} ({activeBooking.cruise?.cruiseLine})</p>
            <p><strong>Destination:</strong> {activeBooking.cruise?.destination}</p>
            <p><strong>Nights:</strong> {activeBooking.cruise?.nights}</p>
          </div>
          <div>
            <p><strong>Customer:</strong> {activeBooking.customer?.fullName}</p>
            <p><strong>Email:</strong> {activeBooking.customer?.email}</p>
            <p><strong>Charged Amount:</strong> <strong style={{ color: 'var(--accent-cyan)' }}>${(activeBooking.grandTotal || activeBooking.summary?.grandTotal || itemized?.grandTotal)?.toFixed(2)}</strong></p>
          </div>
        </div>

        {itemized && (
          <div>
            <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Itemized Breakdown at Time of Booking:</h4>
            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
              <p>• Gross Cruise Fare: ${itemized.grossCruiseFare?.toFixed(2)}</p>
              <p>• Group Discount ({itemized.groupDiscountPercent}%): -${itemized.groupDiscountAmount?.toFixed(2)}</p>
              {itemized.promoValidation?.appliedAmount > 0 && (
                <p>• Promo Code ({itemized.promoValidation.promoCode}): -${itemized.promoValidation.appliedAmount?.toFixed(2)}</p>
              )}
              <p>• Optional Add-ons Total: +${itemized.optionalServicesTotal?.grandServicesTotal?.toFixed(2)}</p>
              <p>• Tax ({itemized.taxRatePercent}%): +${itemized.taxAmount?.toFixed(2)}</p>
              <p>• <strong>Grand Total: ${itemized.grandTotal?.toFixed(2)}</strong></p>
            </div>
          </div>
        )}
      </div>

      <div style={{ textAlign: 'center' }}>
        <button className="btn btn-primary" onClick={onReset}>
          + Book Another Cruise
        </button>
      </div>
    </div>
  );
};
