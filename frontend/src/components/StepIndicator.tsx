import React from 'react';

interface StepIndicatorProps {
  currentStep: number;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  const steps = [
    { num: 1, label: 'Choose Itinerary' },
    { num: 2, label: 'Passengers & Extras' },
    { num: 3, label: 'Itemized Quote' },
    { num: 4, label: 'Confirmation' },
  ];

  // Calculate progress bar width
  const progressPercent = ((currentStep - 1) / (steps.length - 1)) * 90;

  return (
    <div className="step-indicator">
      <div
        className="step-indicator-progress"
        style={{ width: `${progressPercent}%` }}
      />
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
