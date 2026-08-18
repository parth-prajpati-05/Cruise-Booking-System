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
  const [copied, setCopied] = useState(false);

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
      setLookupError(err.message || 'Reference code not found in system database.');
    } finally {
      setSearching(false);
    }
  };

  const handleCopyCode = () => {
    if (activeBooking?.bookingReference) {
      navigator.clipboard.writeText(activeBooking.bookingReference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const snapshot = activeBooking.pricingSnapshot || activeBooking.breakdown || activeBooking;
  const itemized = snapshot.itemizedQuote || activeBooking.breakdown;

  return (
    <div>
      {/* Reference Lookup Tool */}
      <div className="card" style={{ marginBottom: '2rem', padding: '1.25rem 1.75rem' }}>
        <form onSubmit={handleLookup} style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-sub)', whiteSpace: 'nowrap' }}>
            🔍 Retrieve Any Existing Booking Snapshot:
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g. CRZ-2026-X89K2P"
            value={lookupRef}
            onChange={(e) => setLookupRef(e.target.value.toUpperCase())}
            style={{ textTransform: 'uppercase', maxWidth: '280px', fontWeight: 700, letterSpacing: '0.05em' }}
          />
          <button type="submit" className="btn btn-secondary" disabled={searching}>
            {searching ? 'Searching...' : 'Lookup Reference'}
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
              Back to Current Ticket
            </button>
          )}
        </form>
        {lookupError && (
          <div style={{ color: 'var(--rose-accent)', fontSize: '0.85rem', marginTop: '0.6rem' }}>
            ⚠️ {lookupError}
          </div>
        )}
      </div>

      {/* Ticket Receipt Hero */}
      <div className="ticket-card" style={{ padding: '3.5rem 2rem', marginBottom: '2.5rem', textAlign: 'center' }}>
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.2)',
            color: 'var(--emerald-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem auto',
            fontSize: '2.5rem',
            border: '2px solid var(--emerald-accent)',
            boxShadow: '0 0 30px var(--emerald-glow)',
          }}
        >
          ✓
        </div>

        <span className="badge badge-emerald" style={{ marginBottom: '1.25rem' }}>
          ✨ RESERVATION CONFIRMED & CAPACITY LOCKED
        </span>

        <h1 style={{ fontSize: '2.5rem', color: '#fff', marginBottom: '0.5rem' }}>
          Official Cruise Boarding Ticket
        </h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '1.05rem', marginBottom: '2rem' }}>
          Your cruise reservation has been securely committed to our database.
        </p>

        {/* Big Bold Reference Badge */}
        <div
          style={{
            background: 'rgba(3, 7, 18, 0.9)',
            border: '2px dashed var(--cyan-accent)',
            padding: '1.5rem 2.5rem',
            borderRadius: '16px',
            display: 'inline-block',
            boxShadow: '0 0 30px var(--cyan-glow)',
          }}
        >
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            UNIQUE BOOKING REFERENCE CODE
          </span>
          <strong style={{ fontSize: '2.5rem', color: 'var(--cyan-accent)', letterSpacing: '0.12em', fontFamily: 'var(--font-heading)' }}>
            {activeBooking.bookingReference}
          </strong>

          <div style={{ marginTop: '0.75rem' }}>
            <button
              type="button"
              className="badge badge-gold"
              style={{ cursor: 'pointer', padding: '0.4rem 1rem', fontSize: '0.8rem' }}
              onClick={handleCopyCode}
            >
              {copied ? '✓ Copied to Clipboard!' : '📋 Copy Reference Code'}
            </button>
          </div>
        </div>
      </div>

      {/* Persisted Historical Snapshot View */}
      <div className="card" style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ color: 'var(--cyan-accent)', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
          Immutable Pricing Snapshot (Reconstructable Record)
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '1.75rem' }}>
          <div style={{ background: 'rgba(3, 7, 18, 0.5)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-glass)' }}>
            <h4 style={{ color: 'var(--brand-gold)', marginBottom: '0.75rem' }}>Itinerary Details</h4>
            <p><strong>Ship:</strong> {activeBooking.cruise?.ship} ({activeBooking.cruise?.cruiseLine})</p>
            <p><strong>Destination:</strong> 🌴 {activeBooking.cruise?.destination}</p>
            <p><strong>Nights:</strong> 🌙 {activeBooking.cruise?.nights}</p>
          </div>

          <div style={{ background: 'rgba(3, 7, 18, 0.5)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-glass)' }}>
            <h4 style={{ color: 'var(--brand-gold)', marginBottom: '0.75rem' }}>Customer Details</h4>
            <p><strong>Lead Guest:</strong> {activeBooking.customer?.fullName}</p>
            <p><strong>Email:</strong> {activeBooking.customer?.email}</p>
            <p><strong>Total Charged:</strong> <strong style={{ color: 'var(--cyan-accent)', fontSize: '1.2rem' }}>${(activeBooking.grandTotal || activeBooking.summary?.grandTotal || itemized?.grandTotal)?.toFixed(2)}</strong></p>
          </div>
        </div>

        {itemized && (
          <div>
            <h4 style={{ color: 'var(--text-sub)', marginBottom: '0.75rem', fontSize: '0.95rem' }}>
              Historical Financial Snapshot:
            </h4>
            <div style={{ background: 'rgba(3, 7, 18, 0.7)', padding: '1.25rem', borderRadius: '14px', fontSize: '0.9rem', lineHeight: 1.8 }}>
              <p>• Gross Base Fare: ${itemized.grossCruiseFare?.toFixed(2)}</p>
              <p>• Volume Discount ({itemized.groupDiscountPercent}%): -${itemized.groupDiscountAmount?.toFixed(2)}</p>
              {itemized.promoValidation?.appliedAmount > 0 && (
                <p>• Promo Discount ({itemized.promoValidation.promoCode}): -${itemized.promoValidation.appliedAmount?.toFixed(2)}</p>
              )}
              <p>• Optional Add-ons: +${itemized.optionalServicesTotal?.grandServicesTotal?.toFixed(2)}</p>
              <p>• Tax ({itemized.taxRatePercent}%): +${itemized.taxAmount?.toFixed(2)}</p>
              <p style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '0.5rem', marginTop: '0.5rem', fontSize: '1.1rem', color: 'var(--cyan-accent)' }}>
                <strong>• Final Charged Grand Total: ${itemized.grandTotal?.toFixed(2)}</strong>
              </p>
            </div>
          </div>
        )}
      </div>

      <div style={{ textAlign: 'center' }}>
        <button className="btn btn-gold" onClick={onReset}>
          + Book Another Cruise
        </button>
      </div>
    </div>
  );
};
