import React from 'react';

export const Navbar: React.FC = () => {
  return (
    <header className="header">
      <div className="container header-content">
        <a href="#" className="logo">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.5 0 2.5 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
            <path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7" />
            <path d="M19 9 12 3 5 9" />
            <path d="M12 3v7" />
          </svg>
          <div>
            ODYSSEUS <span style={{ fontWeight: 300, color: 'var(--text-primary)' }}>CRUISES</span>
          </div>
        </a>
        <div className="logo-sub">Technical Assessment Booking Portal</div>
      </div>
    </header>
  );
};
