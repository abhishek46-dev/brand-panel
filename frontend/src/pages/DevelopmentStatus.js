import React from 'react';

const DevelopmentStatus = () => {
  return (
    <div className="development-status-page" style={{
      padding: '32px 32px',
      backgroundColor: '#F9FAFB'
    }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ 
          fontSize: '24px', 
          fontWeight: '600', 
          marginBottom: '8px',
          paddingBottom: '4px'
        }}>Development Status</h1>
        <p style={{ 
          color: '#666666',
          fontSize: '14px',
          lineHeight: '1.5'
        }}>Track R&D progress and development status</p>
      </div>
    </div>
  );
};

export default DevelopmentStatus; 