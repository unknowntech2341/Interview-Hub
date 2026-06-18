import React from 'react';
import { Link } from 'react-router-dom';
import { 
  formatPackage, 
  formatRelativeTime, 
  getDifficultyClass, 
  getOutcomeClass 
} from '../utils/helpers';
import { 
  Eye, 
  ThumbsUp, 
  Briefcase, 
  MapPin, 
  Calendar 
} from 'lucide-react';

export default function PostCard({ post }) {
  //  console.log('Rendering PostCard for post:', post);
  const {
    _id,
    title,
    company,
    role,
    package: salary,
    year,
    difficulty,
    outcome,
    tags,
    author,
    likesCount,
    viewsCount,
    createdAt
  } = post;

  // Generate a color based on company name for the profile circle placeholder
  const getCompanyColor = (name) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = [
      '#6366f1', '#3b82f6', '#10b981', '#f59e0b', 
      '#ef4444', '#ec4899', '#8b5cf6', '#14b8a6'
    ];
    return colors[Math.abs(hash) % colors.length];
  };

  const getUserColor = (name) => {
  const colors = [
    '#6366f1',
    '#8b5cf6',
    '#ec4899',
    '#ef4444',
    '#f59e0b',
    '#10b981',
    '#06b6d4'
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash += name.charCodeAt(i);
  }

  return colors[Math.abs(hash) % colors.length];
}; 

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{
            width: '45px',
            height: '45px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: getCompanyColor(company),
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '800',
            fontSize: '1.2rem',
            textTransform: 'uppercase',
            boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)'
          }}>
            {company.charAt(0)}
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.2rem', fontWeight: '700' }}>
              <Link to={`/post/${_id}`} style={{ color: 'var(--text-primary)' }}>
                {title}
              </Link>
            </h3>
            <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)', alignItems: 'center' }}>
              <Link to={`/company/${company.toLowerCase()}`} style={{ fontWeight: '700', color: 'var(--primary)' }}>
                {company}
              </Link>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                <Briefcase size={12} /> {role}
              </span>
            </div>
          </div>
        </div>

        {/* Badges */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-end' }}>
          <span className={`badge ${getDifficultyClass(difficulty)}`}>{difficulty}</span>
          <span className={`badge ${getOutcomeClass(outcome)}`}>{outcome}</span>
        </div>
      </div>

      {/* Package, Year */}
      <div style={{ 
        display: 'flex', 
        gap: '1.5rem', 
        fontSize: '0.85rem', 
        color: 'var(--text-secondary)', 
        backgroundColor: 'var(--bg-primary)', 
        padding: '0.75rem 1rem', 
        borderRadius: 'var(--radius-sm)',
        marginTop: '0.25rem'
      }}>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Package: </span>
          <strong style={{ color: 'var(--text-primary)' }}>{formatPackage(salary)}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Year: </span>
          <strong style={{ color: 'var(--text-primary)' }}>{year}</strong>
        </div>
      </div>

      {/* Tags */}
      {tags && tags.length > 0 && (
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
          {tags.map((tag, idx) => (
            <span 
              key={idx} 
              style={{
                fontSize: '0.75rem',
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-secondary)',
                padding: '2px 8px',
                borderRadius: '4px',
                fontWeight: '500'
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer Info */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginTop: 'auto', 
        paddingTop: '0.75rem', 
        borderTop: '1px solid var(--border-color)',
        fontSize: '0.8rem',
        color: 'var(--text-secondary)'
      }}>
        {/* Author info */}
      {/* Author info */}
<div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>

  <div
    style={{
      width: '24px',
      height: '24px',
      borderRadius: '50%',
      backgroundColor: getUserColor(author?.name || ''),
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 'bold',
      fontSize: '12px'
    }}
  >
    {author?.name?.charAt(0).toUpperCase() || 'U'}
  </div>

  <span>
    By <strong>{author?.name || 'User'}</strong>
    ({formatRelativeTime(createdAt)})
  </span>

</div>
        {/* Views & Likes */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }} title="Views">
            <Eye size={14} /> {viewsCount}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }} title="Likes">
            <ThumbsUp size={14} /> {likesCount}
          </span>
        </div>
      </div>
    </div>
  );
}
