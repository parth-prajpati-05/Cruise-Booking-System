import React from 'react';

interface StepIndicatorProps {
  currentStep: number; // 1: Search, 2: Form, 3: Quote, 4: Confirmation
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  const steps = [
    { num: 1, label: 'Search Itinerary' },
    { num: 2, label: 'Passengers & Extras' },
    { num: 3, label: 'Quote Breakdown' },
    { num: 4, label: 'Confirmation' },
  ];

  return (
    <div className="step-indicator">
      {steps.map((s) => {
        let stateClass = '';
        if (s.num === currentStep) stateClass = 'active';
        else if (s.num < currentStep) stateClass = 'completed';

        return (
          <div key={s.num} className={`step-item ${stateClass}`}>
            <div className="step-number">
              {s.num < currentStep ? '✓' : s.num}
            </div>
            <div className="step-label">{s.label}</div>
          </div>
        );
      })}
    </div>
  );
};
