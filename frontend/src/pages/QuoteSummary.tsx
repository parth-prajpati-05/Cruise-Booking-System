import React, { useState } from 'react';
import {
  CruiseData,
  CustomerInputData,
  PassengerInputData,
  ItemizedQuoteData,
  submitBooking,
} from '../api/client';

interface QuoteSummaryProps {
  cruise: CruiseData;
  customer: CustomerInputData;
  passengers: PassengerInputData[];
  promoCode?: string;
  quote: ItemizedQuoteData;
  onBack: () => void;
  onConfirmSuccess: (bookingData: any) => void;
}

export const QuoteSummary: React.FC<QuoteSummaryProps> = ({
  cruise,
  customer,
  passengers,
  promoCode,
  quote,
  onBack,
  onConfirmSuccess,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    try {
      setSubmitting(true);
      setError(null);
      const result = await submitBooking(cruise.id, customer, passengers, promoCode);
      onConfirmSuccess(result);
    } catch (err: any) {
      setError(err.message || 'Failed to confirm booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.2), rgba(15, 23, 42, 0.95))' }}>
        <h1 style={{ fontSize: '2rem', color: '#fff', marginBottom: '0.4rem' }}>
          Executive Pricing Invoice & Itemized Breakdown
        </h1>
        <p style={{ color: 'var(--text-sub)' }}>
          Review the deterministic pricing computation sequence before securing your reservation.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger">
          <strong>Confirmation Error:</strong> {error}
        </div>
      )}

      {/* Promo Code Validation Status Banner */}
      {promoCode && (
        <div style={{ marginBottom: '1.75rem' }}>
          {quote.promoValidation.isValid ? (
            <div className="alert alert-success">
              🎉 <strong>Promotional Discount Applied!</strong> Code <code>{quote.promoValidation.promoCode}</code> ({quote.promoValidation.discountType}: {quote.promoValidation.discountValue}{quote.promoValidation.discountType === 'PERCENTAGE' ? '%' : '$'}) reduced your cruise fare by <strong>-${quote.promoValidation.appliedAmount.toFixed(2)}</strong>.
            </div>
          ) : (
            <div className="alert alert-danger">
              ⚠️ <strong>Promotional Code Rejected:</strong> {quote.promoValidation.rejectionReason}
            </div>
          )}
        </div>
      )}

      {/* Itinerary & Contact Info Header */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card">
          <h3 style={{ color: 'var(--cyan-accent)', marginBottom: '1rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
            Itinerary Specification
          </h3>
          <div style={{ fontSize: '0.95rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <p><strong>Vessel:</strong> {cruise.ship} ({cruise.cruiseLine})</p>
            <p><strong>Destination:</strong> 🌴 {cruise.destination}</p>
            <p><strong>Duration:</strong> 🌙 {cruise.nights} Nights</p>
            <p><strong>Adult Base Fare:</strong> ${cruise.adultFare.toFixed(2)}</p>
          </div>
        </div>

        <div className="card">
          <h3 style={{ color: 'var(--cyan-accent)', marginBottom: '1rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
            Lead Customer & Guest Summary
          </h3>
          <div style={{ fontSize: '0.95rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <p><strong>Customer Name:</strong> {customer.fullName}</p>
            <p><strong>Contact Email:</strong> {customer.email}</p>
            <p><strong>Guest Count:</strong> {quote.passengerCount} Total ({quote.adultCount} Adult, {quote.childCount} Child)</p>
          </div>
        </div>
      </div>

      {/* Passenger Breakdown Table */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ color: 'var(--cyan-accent)', marginBottom: '1rem' }}>Passenger-by-Passenger Line Itemization</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="breakdown-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Age</th>
                <th>Category</th>
                <th>Fare %</th>
                <th>Base Fare</th>
                <th>Insurance</th>
                <th>Wi-Fi</th>
                <th>Excursion</th>
                <th>Line Total</th>
              </tr>
            </thead>
            <tbody>
              {quote.passengerBreakdown.map((pb) => (
                <tr key={pb.passengerIndex}>
                  <td><strong>{pb.passengerIndex}</strong></td>
                  <td>{pb.age} yrs</td>
                  <td><span className="badge badge-cyan">{pb.ageBandLabel}</span></td>
                  <td>{pb.farePercentage}%</td>
                  <td>${pb.baseFare.toFixed(2)}</td>
                  <td>${pb.insuranceCost.toFixed(2)}</td>
                  <td>${pb.wifiCost.toFixed(2)}</td>
                  <td>${pb.shoreExcursionCost.toFixed(2)}</td>
                  <td><strong style={{ color: '#fff' }}>${(pb.baseFare + pb.servicesTotal).toFixed(2)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Financial Calculation Sequence */}
      <div className="card" style={{ marginBottom: '2.5rem', border: '1px solid var(--cyan-accent)', background: 'rgba(3, 7, 18, 0.85)' }}>
        <h3 style={{ color: 'var(--brand-gold)', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.75rem' }}>
          Full Calculation Sequence (Order of Math)
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '1.05rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>1. Gross Cruise Fare (Passenger Sum):</span>
            <strong>${quote.grossCruiseFare.toFixed(2)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', color: quote.groupDiscountPercent > 0 ? 'var(--emerald-accent)' : 'var(--text-sub)' }}>
            <span>2. Volume Group Discount ({quote.groupDiscountPercent}% for {quote.passengerCount} Passengers):</span>
            <strong>-${quote.groupDiscountAmount.toFixed(2)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>3. Cruise Fare after Volume Discount:</span>
            <strong>${quote.cruiseFareAfterGroupDiscount.toFixed(2)}</strong>
          </div>

          {quote.promoValidation.appliedAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--emerald-accent)' }}>
              <span>4. Promotional Discount ({quote.promoValidation.promoCode}):</span>
              <strong>-${quote.promoValidation.appliedAmount.toFixed(2)}</strong>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-glass)', paddingTop: '0.75rem' }}>
            <span>5. Net Cruise Fare Balance:</span>
            <strong>${quote.netCruiseFare.toFixed(2)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>6. Total Optional Add-on Services:</span>
            <strong>+${quote.optionalServicesTotal.grandServicesTotal.toFixed(2)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed var(--border-glass)', paddingTop: '0.75rem' }}>
            <span>7. Taxable Base Subtotal:</span>
            <strong>${quote.subtotalBeforeTax.toFixed(2)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--brand-gold)' }}>
            <span>8. Sales & Port Tax ({quote.taxRatePercent}%):</span>
            <strong>+${quote.taxAmount.toFixed(2)}</strong>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '2px solid var(--cyan-accent)',
              paddingTop: '1.25rem',
              marginTop: '0.75rem',
            }}
          >
            <span style={{ fontSize: '1.3rem', color: '#fff', fontWeight: 800 }}>GRAND TOTAL CHARGE:</span>
            <span style={{ fontSize: '2rem', color: 'var(--cyan-accent)', fontWeight: 800 }}>
              ${quote.grandTotal.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn btn-secondary" onClick={onBack} disabled={submitting}>
          ← Modify Guests & Extras
        </button>
        <button className="btn btn-gold" onClick={handleConfirm} disabled={submitting}>
          {submitting ? 'Confirming & Locking Seats...' : 'Confirm Reservation & Generate Ticket →'}
        </button>
      </div>
    </div>
  );
};
