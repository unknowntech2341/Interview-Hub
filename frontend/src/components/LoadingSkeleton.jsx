import React from 'react';

export function CardSkeleton() {
  return (
    <div className="card" style={{ padding: '1.5rem', minHeight: '200px' }}>
      <div className="skeleton skeleton-title" style={{ width: '40%', marginBottom: '1rem' }}></div>
      <div className="skeleton skeleton-text" style={{ width: '70%', marginBottom: '0.75rem' }}></div>
      <div className="skeleton skeleton-text" style={{ width: '90%', marginBottom: '1.5rem' }}></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div className="skeleton" style={{ width: '32px', height: '32px', borderRadius: '50%' }}></div>
          <div className="skeleton skeleton-text" style={{ width: '60px', height: '0.75rem', margin: 0 }}></div>
        </div>
        <div className="skeleton" style={{ width: '80px', height: '24px', borderRadius: 'var(--radius-full)' }}></div>
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="skeleton" style={{ width: '30%', height: '2rem' }}></div>
      <div className="skeleton skeleton-title" style={{ width: '80%', height: '2.5rem' }}></div>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
        <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: '50%' }}></div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div className="skeleton" style={{ width: '150px', height: '1rem' }}></div>
          <div className="skeleton" style={{ width: '100px', height: '0.75rem' }}></div>
        </div>
      </div>
      <div className="card" style={{ padding: '2rem' }}>
        <div className="skeleton skeleton-text" style={{ width: '100%' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '95%' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '90%' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '40%', marginBottom: '2rem' }}></div>
        
        <div className="skeleton skeleton-title" style={{ width: '30%', height: '1.5rem' }}></div>
        <div className="skeleton" style={{ width: '100%', height: '100px', marginBottom: '2rem' }}></div>

        <div className="skeleton skeleton-title" style={{ width: '30%', height: '1.5rem' }}></div>
        <div className="skeleton" style={{ width: '100%', height: '80px' }}></div>
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '2rem' }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', height: 'fit-content' }}>
        <div className="skeleton" style={{ width: '120px', height: '120px', borderRadius: '50%' }}></div>
        <div className="skeleton skeleton-title" style={{ width: '80%', height: '1.5rem' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '60%' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '90%', height: '3rem' }}></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <div className="skeleton skeleton-title" style={{ width: '40%' }}></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginTop: '1rem' }}>
            <div className="skeleton" style={{ height: '70px' }}></div>
            <div className="skeleton" style={{ height: '70px' }}></div>
            <div className="skeleton" style={{ height: '70px' }}></div>
            <div className="skeleton" style={{ height: '70px' }}></div>
          </div>
        </div>
        <div className="skeleton skeleton-title" style={{ width: '30%', height: '1.75rem', marginTop: '1rem' }}></div>
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}
