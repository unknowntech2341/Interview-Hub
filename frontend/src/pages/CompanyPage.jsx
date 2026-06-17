import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import PostCard from '../components/PostCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { 
  Building2, 
  Percent, 
  BarChart, 
  Tags, 
  UserCheck, 
  AlertCircle 
} from 'lucide-react';

export default function CompanyPage() {
  const { companyName } = useParams();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  const fetchCompanyData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/posts/company/${companyName}/stats`);
      setStats(res.data.data);
      setLoading(false);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load company details', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanyData();
  }, [companyName]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="skeleton" style={{ height: '80px', width: '250px' }}></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
          <div className="skeleton" style={{ height: '80px' }}></div>
          <div className="skeleton" style={{ height: '80px' }}></div>
          <div className="skeleton" style={{ height: '80px' }}></div>
          <div className="skeleton" style={{ height: '80px' }}></div>
        </div>
        <CardSkeleton />
      </div>
    );
  }

  const { totalPosts, avgDifficulty, selectionRate, mostCommonRoles, mostCommonTags, posts } = stats;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Hero Header */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, var(--primary-light) 0%, rgba(217, 70, 239, 0.03) 100%)',
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem',
        borderLeft: '5px solid var(--primary)'
      }}>
        <div style={{
          width: '60px',
          height: '60px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--bg-secondary)',
          color: 'var(--primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--border-color)'
        }}>
          <Building2 size={32} />
        </div>
        <div>
          <h1 style={{ fontSize: '2rem', margin: 0, textTransform: 'capitalize', fontWeight: '800' }}>
            {companyName}
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Aggregated placement preparation details and interview transcripts.
          </p>
        </div>
      </div>

      {totalPosts === 0 ? (
        <div className="card" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <AlertCircle size={48} style={{ margin: '0 auto 1rem', color: 'var(--text-muted)' }} />
          <h3>No Data Available</h3>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
            There are currently no interview experiences shared for <strong>{companyName}</strong>. Be the first to share!
          </p>
          <Link to="/create-post" className="btn btn-primary">
            Share Experience
          </Link>
        </div>
      ) : (
        <>
          {/* Analytics Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            
            {/* Total Posts */}
            <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Total Experiences</span>
              <h2 style={{ fontSize: '2rem', margin: 0 }}>{totalPosts}</h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Shared by students</span>
            </div>

            {/* Selection Rate */}
            <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Selection Rate</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                <h2 style={{ fontSize: '2rem', margin: 0 }}>{selectionRate}</h2>
                <span style={{ fontSize: '1.1rem', fontWeight: '600' }}>%</span>
              </div>
              
              {/* Progress bar */}
              <div style={{ backgroundColor: 'var(--bg-primary)', height: '6px', borderRadius: '3px', overflow: 'hidden', marginTop: '4px' }}>
                <div style={{ backgroundColor: 'var(--success)', width: `${selectionRate}%`, height: '100%' }}></div>
              </div>
            </div>

            {/* Average Difficulty */}
            <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Average Difficulty</span>
              <h2 style={{ fontSize: '2rem', margin: 0, textTransform: 'capitalize' }}>
                {avgDifficulty}
              </h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Based on round feedbacks</span>
            </div>

            {/* Target Job Roles */}
            <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Top Roles</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '4px' }}>
                {mostCommonRoles.map((role, idx) => (
                  <span key={idx} style={{ fontSize: '0.75rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
                    {role}
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* Related Tags Summary */}
          {mostCommonTags.length > 0 && (
            <div className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', padding: '1rem 1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)' }}>
                <Tags size={16} /> Common Topics:
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {mostCommonTags.map((tag, idx) => (
                  <span key={idx} style={{ fontSize: '0.75rem', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)', padding: '4px 10px', borderRadius: '4px', fontWeight: '500' }}>
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Posts list */}
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              Interview Transcripts
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {posts.map(post => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          </div>
        </>
      )}

    </div>
  );
}
