import React from 'react';

interface Props {
  fullscreen?: boolean;
  text?: string;
  size?: 'sm' | 'md' | 'lg';
}

const LoadingSpinner: React.FC<Props> = ({ fullscreen, text, size = 'md' }) => {
  const sizeClass = size === 'sm' ? 'spinner-sm' : size === 'lg' ? 'spinner-lg' : '';

  if (fullscreen) {
    return (
      <div className="loading-screen" style={{ minHeight: '100vh' }}>
        <div className={`spinner ${sizeClass}`} />
        {text && <p className="text-muted">{text}</p>}
      </div>
    );
  }

  return (
    <div className="loading-screen">
      <div className={`spinner ${sizeClass}`} />
      {text && <p className="text-muted text-sm">{text}</p>}
    </div>
  );
};

export { LoadingSpinner };
export default LoadingSpinner;
