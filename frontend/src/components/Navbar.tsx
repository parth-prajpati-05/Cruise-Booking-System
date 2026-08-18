import React from 'react';

interface NavbarProps {
  currentView: 'USER' | 'ADMIN';
  onToggleView: (view: 'USER' | 'ADMIN') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onToggleView }) => {
  return (
    <header className="header">
      <div className="container header-content">
        <a href="#" className="logo" onClick={() => onToggleView('USER')}>
          <div className="logo-icon-bg">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.5 0 2.5 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
              <path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7" />
              <path d="M19 9 12 3 5 9" />
              <path d="M12 3v7" />
            </svg>
          </div>
          <div>
            ODYSSEUS <span style={{ color: 'var(--brand-gold)', fontWeight: 400 }}>LUXURY CRUISES</span>
          </div>
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <button
            className={`btn ${currentView === 'ADMIN' ? 'btn-gold' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1.1rem', fontSize: '0.85rem' }}
            onClick={() => onToggleView(currentView === 'USER' ? 'ADMIN' : 'USER')}
          >
            {currentView === 'USER' ? '🛠️ Open Admin Dashboard' : '🚢 Back to Booking Portal'}
          </button>
          <span className="badge badge-gold">USD ($)</span>
        </div>
      </div>
    </header>
  );
};
