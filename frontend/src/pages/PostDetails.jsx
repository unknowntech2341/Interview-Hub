import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { DetailSkeleton } from '../components/LoadingSkeleton';
import { 
  formatDate, 
  formatPackage, 
  getDifficultyClass, 
  getOutcomeClass 
} from '../utils/helpers';
import { 
  ThumbsUp, 
  Bookmark, 
  Eye, 
  MessageSquare, 
  ChevronRight, 
  User, 
  Clock, 
  PlusCircle, 
  Trash2, 
  Reply, 
  ArrowLeft 
} from 'lucide-react';

export default function PostDetails() {
  const { id } = useParams();
  const { user, isModerator } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  
  // Likes & Bookmarks state
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);

  // Comments state
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  
  // Reply inputs state (keys: commentId)
  const [replyInputs, setReplyInputs] = useState({});
  const [activeReplyId, setActiveReplyId] = useState(null);

  // Fetch post details, comments, and check if bookmarked/liked
  const fetchDetails = async () => {
    try {
      const res = await api.get(`/posts/${id}`);
      const postData = res.data.data;
      setPost(postData);
      setRelated(res.data.related || []);
      setLikesCount(postData.likesCount);
      
      if (user) {
        setLiked(postData.likes.includes(user._id));
        setBookmarked(user.bookmarks?.includes(postData._id) || false);
      }

      // Fetch comments
      const commentsRes = await api.get(`/comments/post/${id}`);
      setComments(commentsRes.data.data);
      
      setLoading(false);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load details', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchDetails();
  }, [id, user]);

  // Handle Like Toggle
  const handleLike = async () => {
    if (!user) {
      addToast('Please login to like this experience', 'warning');
      navigate('/login');
      return;
    }
    try {
      const res = await api.post(`/posts/${id}/like`);
      setLiked(res.data.isLiked);
      setLikesCount(res.data.likesCount);
      addToast(res.data.isLiked ? 'Post liked!' : 'Post unliked.', 'success');
    } catch (err) {
      addToast('Error liking post', 'error');
    }
  };

  // Handle Bookmark Toggle
  const handleBookmark = async () => {
    if (!user) {
      addToast('Please login to bookmark this experience', 'warning');
      navigate('/login');
      return;
    }
    try {
      if (bookmarked) {
        await api.delete(`/bookmarks/${id}`);
        setBookmarked(false);
        addToast('Bookmark removed', 'success');
      } else {
        await api.post('/bookmarks', { post: id });
        setBookmarked(true);
        addToast('Bookmark added', 'success');
      }
    } catch (err) {
      addToast('Error updating bookmarks', 'error');
    }
  };

  // Handle posting main comment
  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!user) {
      addToast('Please login to comment', 'warning');
      navigate('/login');
      return;
    }
    if (!newComment.trim()) return;

    setCommentLoading(true);
    try {
      const res = await api.post('/comments', { post: id, text: newComment });
      setComments(prev => [res.data.data, ...prev]);
      setNewComment('');
      addToast('Comment added successfully', 'success');
    } catch (err) {
      addToast('Failed to add comment', 'error');
    } finally {
      setCommentLoading(false);
    }
  };

  // Handle posting reply
  const handlePostReply = async (commentId) => {
    const replyText = replyInputs[commentId];
    if (!replyText || !replyText.trim()) return;

    try {
      const res = await api.post('/comments', { 
        post: id, 
        text: replyText, 
        commentId 
      });
      
      // Update comments array with updated parent comment containing the new reply
      setComments(prev => prev.map(c => c._id === commentId ? res.data.data : c));
      setReplyInputs(prev => ({ ...prev, [commentId]: '' }));
      setActiveReplyId(null);
      addToast('Reply added successfully', 'success');
    } catch (err) {
      addToast('Failed to reply', 'error');
    }
  };

  // Handle deleting main comment
  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Delete this comment?')) {
      try {
        await api.delete(`/comments/${commentId}`);
        setComments(prev => prev.filter(c => c._id !== commentId));
        addToast('Comment deleted', 'success');
      } catch (err) {
        addToast('Failed to delete comment', 'error');
      }
    }
  };

  // Handle deleting reply
  const handleDeleteReply = async (commentId, replyId) => {
    if (window.confirm('Delete this reply?')) {
      try {
        const res = await api.delete(`/comments/${commentId}/reply/${replyId}`);
        setComments(prev => prev.map(c => c._id === commentId ? res.data.data : c));
        addToast('Reply deleted', 'success');
      } catch (err) {
        addToast('Failed to delete reply', 'error');
      }
    }
  };

  if (loading) {
    return <DetailSkeleton />;
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr', gap: '2rem' }}>
      
      {/* Left Column: Post Details & Comments */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Back Link */}
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem', fontWeight: '600' }}>
          <ArrowLeft size={16} /> Back to Experiences
        </Link>

        {/* Header Block */}
        <div className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--primary)' }}>
                {post.company} Interview Experience
              </span>
              <h1 style={{ fontSize: '2rem', margin: '0.25rem 0 0.5rem', fontWeight: '800' }}>{post.title}</h1>
              
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-secondary)', alignItems: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <User size={14} /> Role: <strong>{post.role}</strong>
                </span>
                <span>•</span>
                <span>Package: <strong>{formatPackage(post.package)}</strong></span>
                <span>•</span>
                <span>Year: <strong>{post.year}</strong></span>
              </div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'flex-end' }}>
              <span className={`badge ${getDifficultyClass(post.difficulty)}`}>{post.difficulty}</span>
              <span className={`badge ${getOutcomeClass(post.outcome)}`}>{post.outcome}</span>
            </div>
          </div>

          {/* Action Row (Likes, Bookmarks, Views) */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid var(--border-color)',
            borderBottom: '1px solid var(--border-color)',
            padding: '0.75rem 0',
            marginTop: '0.5rem'
          }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                onClick={handleLike}
                className="btn btn-secondary" 
                style={{ 
                  padding: '0.5rem 1rem', 
                  fontSize: '0.85rem',
                  backgroundColor: liked ? 'var(--primary-light)' : 'var(--bg-primary)',
                  borderColor: liked ? 'var(--primary)' : 'var(--border-color)',
                  color: liked ? 'var(--primary)' : 'var(--text-primary)'
                }}
              >
                <ThumbsUp size={16} fill={liked ? 'currentColor' : 'none'} /> {likesCount} Likes
              </button>

              <button 
                onClick={handleBookmark}
                className="btn btn-secondary" 
                style={{ 
                  padding: '0.5rem 1rem', 
                  fontSize: '0.85rem',
                  backgroundColor: bookmarked ? 'var(--primary-light)' : 'var(--bg-primary)',
                  borderColor: bookmarked ? 'var(--primary)' : 'var(--border-color)',
                  color: bookmarked ? 'var(--primary)' : 'var(--text-primary)'
                }}
              >
                <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} /> 
                {bookmarked ? 'Saved' : 'Bookmark'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Eye size={14} /> {post.viewsCount} Views
              </span>
              <span>•</span>
              <span>{formatDate(post.createdAt)}</span>
            </div>
          </div>

          {/* Author Card info */}
          <div style={{ 
            display: 'flex', 
            gap: '1rem', 
            alignItems: 'center', 
            backgroundColor: 'var(--bg-primary)', 
            padding: '1rem', 
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)'
          }}>
            <img 
              src={post.author?.avatar} 
              alt={post.author?.name} 
              style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
              onError={(e) => {
                e.target.src = 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg';
              }}
            />
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Shared by</span>
              <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{post.author?.name}</h4>
              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{post.author?.bio}</p>
            </div>
          </div>

        </div>

        {/* Recruitment Rounds Block */}
        <div>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Recruitment Rounds</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {post.rounds.map((round, index) => (
              <div key={round._id} className="card" style={{ borderLeft: '4px solid var(--primary)', padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ 
                    backgroundColor: 'var(--primary)', 
                    color: 'white', 
                    width: '24px', 
                    height: '24px', 
                    borderRadius: '50%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontSize: '0.8rem',
                    fontWeight: 'bold'
                  }}>
                    {index + 1}
                  </span>
                  {round.name}
                </h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                  {round.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Questions Asked Block */}
        <div className="card">
          <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Questions Asked</h2>
          <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.95rem' }}>
            {post.questions.map((q, idx) => (
              <li key={idx} style={{ color: 'var(--text-primary)', lineHeight: '1.5' }}>
                {q}
              </li>
            ))}
          </ul>
        </div>

        {/* Preparation Tips Block */}
        <div className="card">
          <h2 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Preparation Tips & Resources</h2>
          <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
            {post.preparationTips}
          </p>
        </div>

        {/* Tags Block */}
        {post.tags && post.tags.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {post.tags.map((tag, idx) => (
              <span key={idx} style={{ fontSize: '0.8rem', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)', padding: '4px 10px', borderRadius: '4px', fontWeight: '600' }}>
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Discussion Section (Comments) */}
        <div>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={20} /> Discussion ({comments.length})
          </h2>
          
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* New Comment Form */}
            <form onSubmit={handlePostComment} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <textarea 
                className="form-control" 
                rows="3" 
                placeholder={user ? "Add a public comment..." : "Please log in to participate in discussion..."}
                value={newComment} 
                onChange={(e) => setNewComment(e.target.value)}
                disabled={!user || commentLoading}
                required
              />
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={!user || commentLoading || !newComment.trim()}
                style={{ alignSelf: 'flex-end', padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}
              >
                {commentLoading ? 'Posting...' : 'Comment'}
              </button>
            </form>

            {/* Comments List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '0.5rem' }}>
              {comments.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', padding: '1rem 0' }}>
                  No comments yet. Start the conversation!
                </div>
              ) : (
                comments.map(comment => {
                  const isCommentOwner = user && comment.user._id === user._id;
                  const isPostAuthor = user && post.author._id === user._id;
                  const canDeleteComment = isCommentOwner || isPostAuthor || (user && isModerator());

                  return (
                    <div key={comment._id} style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem' }}>
                      {/* Avatar */}
                      <img 
                        src={comment.user.avatar} 
                        alt={comment.user.name} 
                        style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                        onError={(e) => { e.target.src = 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg'; }}
                      />
                      
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        
                        {/* User Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>{comment.user.name}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '8px' }}>
                              {new Date(comment.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          
                          {canDeleteComment && (
                            <button 
                              onClick={() => handleDeleteComment(comment._id)}
                              style={{ color: 'var(--danger)', cursor: 'pointer', opacity: 0.8 }}
                              title="Delete Comment"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                        
                        {/* Text */}
                        <p style={{ margin: '4px 0', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                          {comment.text}
                        </p>

                        {/* Reply trigger button */}
                        {user && (
                          <button 
                            onClick={() => {
                              setActiveReplyId(activeReplyId === comment._id ? null : comment._id);
                            }}
                            style={{ 
                              display: 'inline-flex', 
                              alignItems: 'center', 
                              gap: '4px', 
                              fontSize: '0.75rem', 
                              color: 'var(--primary)',
                              fontWeight: '600',
                              cursor: 'pointer',
                              marginTop: '4px',
                              width: 'fit-content'
                            }}
                          >
                            <Reply size={12} /> Reply
                          </button>
                        )}

                        {/* Inline Reply input field */}
                        {activeReplyId === comment._id && (
                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                            <input 
                              type="text" 
                              className="form-control" 
                              placeholder="Write a reply..."
                              value={replyInputs[comment._id] || ''}
                              onChange={(e) => setReplyInputs(prev => ({ ...prev, [comment._id]: e.target.value }))}
                              style={{ flex: 1, padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                            />
                            <button 
                              onClick={() => handlePostReply(comment._id)}
                              className="btn btn-primary"
                              style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                            >
                              Send
                            </button>
                          </div>
                        )}

                        {/* Nested Replies List */}
                        {comment.replies && comment.replies.length > 0 && (
                          <div style={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            gap: '0.75rem', 
                            marginTop: '0.75rem',
                            paddingLeft: '1rem',
                            borderLeft: '2px solid var(--border-color)'
                          }}>
                            {comment.replies.map(reply => {
                              const isReplyOwner = user && reply.user._id === user._id;
                              const canDeleteReply = isReplyOwner || isCommentOwner || isPostAuthor || (user && isModerator());

                              return (
                                <div key={reply._id} style={{ display: 'flex', gap: '0.75rem' }}>
                                  <img 
                                    src={reply.user.avatar} 
                                    alt={reply.user.name} 
                                    style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                                    onError={(e) => { e.target.src = 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg'; }}
                                  />
                                  <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <div>
                                        <span style={{ fontWeight: '700', fontSize: '0.85rem' }}>{reply.user.name}</span>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: '8px' }}>
                                          {new Date(reply.createdAt).toLocaleDateString()}
                                        </span>
                                      </div>
                                      {canDeleteReply && (
                                        <button 
                                          onClick={() => handleDeleteReply(comment._id, reply._id)}
                                          style={{ color: 'var(--danger)', cursor: 'pointer', opacity: 0.7 }}
                                          title="Delete Reply"
                                        >
                                          <Trash2 size={12} />
                                        </button>
                                      )}
                                    </div>
                                    <p style={{ margin: '2px 0', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                                      {reply.text}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>
        </div>

      </div>

      {/* Right Column: Sidebar (Recommendations) */}
      <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '3rem' }}>
        <div className="card" style={{ height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            Related Experiences
          </h3>
          
          {related.length === 0 ? (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, textAlign: 'center' }}>
              No related experiences found.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {related.map(rel => (
                <div key={rel._id} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <Link to={`/post/${rel._id}`} style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    {rel.title}
                  </Link>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    <span>{rel.company} • {rel.role}</span>
                    <span className={`badge ${getDifficultyClass(rel.difficulty)}`} style={{ transform: 'scale(0.85)' }}>
                      {rel.difficulty}
                    </span>
                  </div>
                  <hr style={{ border: 'none', borderBottom: '1px solid var(--border-color)', marginTop: '6px' }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

    </div>
  );
}
