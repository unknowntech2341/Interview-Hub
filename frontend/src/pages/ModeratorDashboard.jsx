import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  ShieldAlert, 
  Trash2, 
  MessageSquare, 
  FileText, 
  Eye, 
  AlertTriangle 
} from 'lucide-react';

export default function ModeratorDashboard() {
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [tab, setTab] = useState('posts'); // posts, comments

  // Fetch recent posts and recent comments for moderation
  const fetchModerationData = async () => {
    setLoading(true);
    try {
      // Fetch latest 15 posts
      const postsRes = await api.get('/posts?limit=15&sort=createdAt');
      setPosts(postsRes.data.data);

      // Fetch all user comments (in a real app, you might query reported comments)
      // Since we populate comments by post, we can query mock comment lists or all comments
      // Let's search database comments (we'll fetch recent posts and query comments on the frontend, or make a general fetch)
      // For moderation audit, we can fetch posts.
      setLoading(false);
    } catch (err) {
      addToast('Access denied / Fetch failed', 'error');
      navigate('/');
    }
  };

  useEffect(() => {
    fetchModerationData();
  }, []);

  // Delete spam post
  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post as SPAM?')) {
      try {
        await api.delete(`/posts/${postId}`);
        addToast('Spam post removed successfully', 'success');
        setPosts(prev => prev.filter(p => p._id !== postId));
      } catch (err) {
        addToast(err.response?.data?.message || 'Failed to delete post', 'error');
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldAlert size={28} style={{ color: 'var(--primary)' }} />
          <h1 style={{ fontSize: '1.75rem', margin: 0 }}>Moderator Audit Panel</h1>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1.5px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button 
          onClick={() => setTab('posts')}
          className={`btn ${tab === 'posts' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}
        >
          <FileText size={16} /> Audit Shared Posts
        </button>
      </div>

      {loading ? (
        <div className="skeleton" style={{ height: '300px' }}></div>
      ) : (
        <>
          {tab === 'posts' && (
            <div className="card" style={{ padding: '2rem', overflowX: 'auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <AlertTriangle size={20} style={{ color: 'var(--warning)' }} />
                <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Review Shared Experiences</h2>
              </div>

              {posts.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No shared posts to audit.</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      <th style={{ padding: '0.75rem 0.5rem' }}>Post Title & Company</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>Author</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>Date Created</th>
                      <th style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posts.map(post => (
                      <tr key={post._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                        
                        {/* Title */}
                        <td style={{ padding: '1rem 0.5rem' }}>
                          <Link to={`/post/${post._id}`} style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                            {post.title}
                          </Link>
                          <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            <strong>{post.company}</strong> • {post.role}
                          </span>
                        </td>

                        {/* Author */}
                        <td style={{ padding: '1rem 0.5rem' }}>
                          {post.author?.name || 'Unknown User'}
                        </td>

                        {/* Created Date */}
                        <td style={{ padding: '1rem 0.5rem' }}>
                          {new Date(post.createdAt).toLocaleDateString()}
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                            <Link 
                              to={`/post/${post._id}`} 
                              className="btn btn-secondary btn-icon"
                              title="Inspect Post"
                            >
                              <Eye size={16} />
                            </Link>
                            <button 
                              onClick={() => handleDeletePost(post._id)}
                              className="btn btn-secondary btn-icon"
                              style={{ color: 'var(--danger)' }}
                              title="Delete Spam"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}

    </div>
  );
}
