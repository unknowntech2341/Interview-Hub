import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import PostCard from '../components/PostCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { Bookmark, FolderOpen } from 'lucide-react';

export default function Bookmarks() {
  const { addToast } = useToast();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = async () => {
    try {
      const res = await api.get('/bookmarks');
      setBookmarks(res.data.data);
      setLoading(false);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load bookmarks', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <Bookmark size={28} style={{ color: 'var(--primary)' }} />
        <h1 style={{ fontSize: '1.75rem', margin: 0 }}>My Bookmarked Experiences</h1>
      </div>

      {/* Bookmarks Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="card" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <FolderOpen size={48} style={{ margin: '0 auto 1rem', color: 'var(--text-muted)' }} />
          <h3>No Bookmarks Found</h3>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Browse interview experiences and click the bookmark button to save them here for last-minute revisions.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {bookmarks.map(b => (
            // In bookmark API, b.post holds the populated post object
            b.post && <PostCard key={b._id} post={b.post} />
          ))}
        </div>
      )}

    </div>
  );
}
