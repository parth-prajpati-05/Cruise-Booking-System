import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { StepIndicator } from './components/StepIndicator';
import { SearchCruises } from './pages/SearchCruises';
import { BookingForm } from './pages/BookingForm';
import { QuoteSummary } from './pages/QuoteSummary';
import { Confirmation } from './pages/Confirmation';
import { AdminPanel } from './pages/AdminPanel';
import { CruiseData, CustomerInputData, PassengerInputData, ItemizedQuoteData, requestQuote } from './api/client';

export const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<'USER' | 'ADMIN'>('USER');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedCruise, setSelectedCruise] = useState<CruiseData | null>(null);
  const [customer, setCustomer] = useState<CustomerInputData | null>(null);
  const [passengers, setPassengers] = useState<PassengerInputData[]>([]);
  const [promoCode, setPromoCode] = useState<string | undefined>(undefined);
  const [quoteData, setQuoteData] = useState<ItemizedQuoteData | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<any | null>(null);

  const [loadingQuote, setLoadingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const handleSelectCruise = (cruise: CruiseData) => {
    setSelectedCruise(cruise);
    setCurrentStep(2);
  };

  const handleFormSubmit = async (data: {
    customer: CustomerInputData;
    passengers: PassengerInputData[];
    promoCode?: string;
  }) => {
    if (!selectedCruise) return;
    setCustomer(data.customer);
    setPassengers(data.passengers);
    setPromoCode(data.promoCode);

    try {
      setLoadingQuote(true);
      setQuoteError(null);
      const res = await requestQuote(
        selectedCruise.id,
        data.passengers,
        data.promoCode,
        data.customer.email
      );
      setQuoteData(res.quote);
      setCurrentStep(3);
    } catch (err: any) {
      setQuoteError(err.message || 'Failed to compute itemized quote breakdown.');
    } finally {
      setLoadingQuote(false);
    }
  };

  const handleConfirmSuccess = (bookingResult: any) => {
    setConfirmedBooking(bookingResult);
    setCurrentStep(4);
  };

  const handleReset = () => {
    setSelectedCruise(null);
    setCustomer(null);
    setPassengers([]);
    setPromoCode(undefined);
    setQuoteData(null);
    setConfirmedBooking(null);
    setCurrentStep(1);
  };

  return (
    <div>
      <Navbar currentView={viewMode} onToggleView={(v) => setViewMode(v)} />

      <main className="container">
        {viewMode === 'ADMIN' ? (
          <AdminPanel />
        ) : (
          <>
            <StepIndicator currentStep={currentStep} />

            {quoteError && (
              <div className="alert alert-danger">
                <strong>Quote Error:</strong> {quoteError}
              </div>
            )}

            {loadingQuote && (
              <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: 'var(--cyan-accent)' }}>Calculating real-time itemized breakdown...</p>
              </div>
            )}

            {!loadingQuote && (
              <>
                {currentStep === 1 && (
                  <SearchCruises onSelectCruise={handleSelectCruise} />
                )}

                {currentStep === 2 && selectedCruise && (
                  <BookingForm
                    cruise={selectedCruise}
                    onBack={() => setCurrentStep(1)}
                    onSubmit={handleFormSubmit}
                  />
                )}

                {currentStep === 3 && selectedCruise && customer && quoteData && (
                  <QuoteSummary
                    cruise={selectedCruise}
                    customer={customer}
                    passengers={passengers}
                    promoCode={promoCode}
                    quote={quoteData}
                    onBack={() => setCurrentStep(2)}
                    onConfirmSuccess={handleConfirmSuccess}
                  />
                )}

                {currentStep === 4 && confirmedBooking && (
                  <Confirmation
                    bookingData={confirmedBooking}
                    onReset={handleReset}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default App;
