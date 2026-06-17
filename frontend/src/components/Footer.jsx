import React from 'react';

export default function Footer() {
  return (
    <footer className="footer">
      <div style={{ maxWidth: 'var(--max-width)', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div>
          <strong>InterviewHub</strong> &copy; {new Date().getFullYear()} — Placement Preparation Platform
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          Built with React, Express, MongoDB, and Mongoose for students to collaborate and excel.
        </div>
      </div>
    </footer>
  );
}
