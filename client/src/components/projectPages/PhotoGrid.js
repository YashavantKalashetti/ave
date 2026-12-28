import * as React from 'react';

export default function WovenImageList({ images = [] }) {
  const orderedImages = images.filter(Boolean);

  if (orderedImages.length === 0) return null;

  return (
    <div
      style={{
        width: 'min(1200px, 92vw)',
        margin: '0 auto',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 12,
        }}
      >
        {orderedImages.map((item, index) => (
          <div
            key={`${item}-${index}`}
            style={{
              borderRadius: 8,
              overflow: 'hidden',
              background: '#f5f5f5',
              boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
            }}
          >
            <img
              src={item}
              alt={`Project image ${index + 1}`}
              loading="lazy"
              style={{
                width: '100%',
                height: 220,
                objectFit: 'cover',
                display: 'block',
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
