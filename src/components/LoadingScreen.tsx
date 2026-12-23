import React from 'react';

interface LoadingScreenProps {
  isFadingOut?: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  isFadingOut = false,
}) => {
  return (
    <div
      className={`loading-screen ${isFadingOut ? 'loading-screen--fade-out' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Sandeep App"
    >
      <div className="loading-card">
        <div className="loading-logo-wrap" aria-hidden="true">
          <div className="loading-logo-ring" />
          <div className="loading-logo">✓</div>
        </div>

        <h1 className="loading-title">Sandeep App</h1>
        <p className="loading-subtitle">Preparing your tasks…</p>

        <div className="loading-track" aria-hidden="true">
          <div className="loading-bar" />
        </div>
      </div>
    </div>
  );
};
