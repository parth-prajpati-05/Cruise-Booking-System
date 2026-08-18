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
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
          Itemized Quote & Breakdown
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Review your exact pricing breakdown before confirming your reservation.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger">
          <strong>Confirmation Error:</strong> {error}
        </div>
      )}

      {/* Promo Code Validation Status Banner */}
      {promoCode && (
        <div style={{ marginBottom: '1.5rem' }}>
          {quote.promoValidation.isValid ? (
            <div className="alert alert-success">
              <strong>Promo Applied!</strong> Code <code>{quote.promoValidation.promoCode}</code> ({quote.promoValidation.discountType}: {quote.promoValidation.discountValue}{quote.promoValidation.discountType === 'PERCENTAGE' ? '%' : '$'}) reduced your fare by <strong>-${quote.promoValidation.appliedAmount.toFixed(2)}</strong>.
            </div>
          ) : (
            <div className="alert alert-danger">
              <strong>Promo Code Rejected:</strong> {quote.promoValidation.rejectionReason}
            </div>
          )}
        </div>
      )}

      {/* Itinerary & Contact Info Header */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '0.75rem' }}>Itinerary Summary</h3>
          <div style={{ fontSize: '0.95rem' }}>
            <p><strong>Ship:</strong> {cruise.ship} ({cruise.cruiseLine})</p>
            <p><strong>Destination:</strong> {cruise.destination}</p>
            <p><strong>Duration:</strong> {cruise.nights} Nights</p>
            <p><strong>Adult Base Fare:</strong> ${cruise.adultFare.toFixed(2)}</p>
          </div>
        </div>

        <div className="card">
          <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '0.75rem' }}>Lead Customer Details</h3>
          <div style={{ fontSize: '0.95rem' }}>
            <p><strong>Name:</strong> {customer.fullName}</p>
            <p><strong>Email:</strong> {customer.email}</p>
            <p><strong>Passengers:</strong> {quote.passengerCount} Total ({quote.adultCount} Adult, {quote.childCount} Child)</p>
          </div>
        </div>
      </div>

      {/* Passenger Breakdown Table */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '1rem' }}>Passenger Base Fares & Add-ons</h3>
        <table className="breakdown-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Age</th>
              <th>Age Band Category</th>
              <th>Fare %</th>
              <th>Base Fare</th>
              <th>Insurance</th>
              <th>Wi-Fi</th>
              <th>Excursion</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {quote.passengerBreakdown.map((pb) => (
              <tr key={pb.passengerIndex}>
                <td>{pb.passengerIndex}</td>
                <td>{pb.age}</td>
                <td><span className="badge badge-cyan">{pb.ageBandLabel}</span></td>
                <td>{pb.farePercentage}%</td>
                <td>${pb.baseFare.toFixed(2)}</td>
                <td>${pb.insuranceCost.toFixed(2)}</td>
                <td>${pb.wifiCost.toFixed(2)}</td>
                <td>${pb.shoreExcursionCost.toFixed(2)}</td>
                <td><strong>${(pb.baseFare + pb.servicesTotal).toFixed(2)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Itemized Cost Summary & Calculations */}
      <div className="card summary-total-card" style={{ marginBottom: '2rem', padding: '2rem' }}>
        <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '1.5rem' }}>Full Cost Calculation Order</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Gross Cruise Fare (Passenger Age Sum):</span>
            <strong>${quote.grossCruiseFare.toFixed(2)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', color: quote.groupDiscountPercent > 0 ? 'var(--accent-emerald)' : 'var(--text-secondary)' }}>
            <span>Group Volume Discount ({quote.groupDiscountPercent}% for {quote.passengerCount} Passengers):</span>
            <strong>-${quote.groupDiscountAmount.toFixed(2)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Cruise Fare after Group Discount:</span>
            <strong>${quote.cruiseFareAfterGroupDiscount.toFixed(2)}</strong>
          </div>

          {quote.promoValidation.appliedAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-emerald)' }}>
              <span>Promo Code ({quote.promoValidation.promoCode}) Discount:</span>
              <strong>-${quote.promoValidation.appliedAmount.toFixed(2)}</strong>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
            <span>Net Cruise Fare:</span>
            <strong>${quote.netCruiseFare.toFixed(2)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Optional Services Total (Insurance + Wi-Fi + Excursions):</span>
            <strong>+${quote.optionalServicesTotal.grandServicesTotal.toFixed(2)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed var(--border-color)', paddingTop: '0.5rem' }}>
            <span>Taxable Subtotal:</span>
            <strong>${quote.subtotalBeforeTax.toFixed(2)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-amber)' }}>
            <span>Sales & Port Tax ({quote.taxRatePercent}%):</span>
            <strong>+${quote.taxAmount.toFixed(2)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid var(--accent-cyan)', paddingTop: '1rem', marginTop: '0.5rem', fontSize: '1.4rem' }}>
            <span style={{ color: 'var(--text-primary)', fontWeight: 800 }}>GRAND TOTAL TO CHARGE:</span>
            <span style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>${quote.grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button className="btn btn-secondary" onClick={onBack} disabled={submitting}>
          ← Edit Passengers & Extras
        </button>
        <button className="btn btn-primary" onClick={handleConfirm} disabled={submitting}>
          {submitting ? 'Confirming Reservation & Locking Capacity...' : 'Confirm Booking & Issue Reference Code →'}
        </button>
      </div>
    </div>
  );
};
