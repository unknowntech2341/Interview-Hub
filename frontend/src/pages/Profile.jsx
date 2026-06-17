import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { ProfileSkeleton } from '../components/LoadingSkeleton';
import { 
  User, 
  Mail, 
  Shield, 
  Award, 
  ThumbsUp, 
  FileText, 
  Edit3, 
  Trash2, 
  Camera, 
  X, 
  Save 
} from 'lucide-react';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [profileData, setProfileData] = useState(null);
  
  // Edit Profile mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  // Fetch full profile and user statistics
  const fetchProfileDetails = async () => {
    try {
      const res = await api.get('/users/profile');
      setProfileData(res.data.data);
      setEditName(res.data.data.user.name);
      setEditBio(res.data.data.user.bio);
      setAvatarPreview(res.data.data.user.avatar);
      setLoading(false);
    } catch (err) {
      addToast('Failed to load profile details', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileDetails();
  }, [user]);

  // Handle avatar changes
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        addToast('File size must be under 5MB', 'warning');
        return;
      }
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  // Submit profile changes
  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    setSaveLoading(true);

    const formData = new FormData();
    formData.append('name', editName);
    formData.append('bio', editBio);
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    const result = await updateProfile(formData);
    setSaveLoading(false);

    if (result.success) {
      addToast('Profile updated successfully', 'success');
      setIsEditing(false);
      fetchProfileDetails();
    } else {
      addToast(result.error, 'error');
    }
  };

  // Delete experience handler
  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this interview experience?')) {
      try {
        await api.delete(`/posts/${postId}`);
        addToast('Interview experience deleted', 'success');
        fetchProfileDetails(); // Reload
      } catch (err) {
        addToast(err.response?.data?.message || 'Failed to delete post', 'error');
      }
    }
  };

  if (loading) {
    return <ProfileSkeleton />;
  }

  const { stats, posts } = profileData;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2.5fr', gap: '2rem' }}>
      
      {/* Sidebar: Profile Details */}
      <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '1.25rem', position: 'relative' }}>
          
          {/* Avatar Upload Dropzone/Icon */}
          <div style={{ position: 'relative', width: '120px', height: '120px' }}>
            <img 
              src={avatarPreview} 
              alt={editName} 
              style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)' }} 
              onError={(e) => {
                e.target.src = 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg';
              }}
            />
            {isEditing && (
              <label 
                htmlFor="avatar-upload" 
                style={{
                  position: 'absolute',
                  bottom: '0',
                  right: '0',
                  backgroundColor: 'var(--primary)',
                  color: 'white',
                  borderRadius: '50%',
                  padding: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-md)'
                }}
              >
                <Camera size={16} />
                <input 
                  id="avatar-upload" 
                  type="file" 
                  accept="image/*" 
                  onChange={handleAvatarChange} 
                  style={{ display: 'none' }} 
                />
              </label>
            )}
          </div>

          <div>
            <h2 style={{ fontSize: '1.4rem', margin: 0, fontWeight: '800' }}>{profileData.user.name}</h2>
            <div style={{ display: 'flex', alignItems: 'center', justify: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'capitalize', marginTop: '0.25rem' }}>
              <Shield size={14} /> {profileData.user.role}
            </div>
          </div>

          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: 0 }}>
            {profileData.user.bio}
          </p>

          <div style={{ borderTop: '1px solid var(--border-color)', width: '100%', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-start', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={16} style={{ color: 'var(--text-muted)' }} /> {profileData.user.email}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={16} style={{ color: '#eab308' }} /> Score: <strong>{stats.contributionScore} pts</strong>
            </div>
          </div>

          {!isEditing ? (
            <button 
              className="btn btn-secondary" 
              onClick={() => setIsEditing(true)} 
              style={{ width: '100%', fontSize: '0.9rem' }}
            >
              <Edit3 size={16} /> Edit Profile
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => {
                  setIsEditing(false);
                  setAvatarPreview(profileData.user.avatar);
                  setEditName(profileData.user.name);
                  setEditBio(profileData.user.bio);
                  setAvatarFile(null);
                }} 
                style={{ flex: 1, padding: '0.5rem' }}
              >
                <X size={16} /> Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleSubmitProfile} 
                disabled={saveLoading}
                style={{ flex: 1, padding: '0.5rem' }}
              >
                <Save size={16} /> Save
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Editing Bio Form */}
        {isEditing && (
          <div className="card" style={{ animation: 'slide-down 0.2s ease' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Edit Personal Details</h3>
            <form onSubmit={handleSubmitProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="edit-name">Display Name</label>
                <input 
                  id="edit-name" 
                  type="text" 
                  className="form-control" 
                  value={editName} 
                  onChange={(e) => setEditName(e.target.value)} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="edit-bio">Short Bio (max 200 chars)</label>
                <textarea 
                  id="edit-bio" 
                  className="form-control" 
                  rows="3" 
                  value={editBio} 
                  onChange={(e) => setEditBio(e.target.value)} 
                  maxLength="200"
                />
              </div>
            </form>
          </div>
        )}

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem' }}>
            <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <FileText size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Experiences</span>
              <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{stats.totalPosts}</h3>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem' }}>
            <div style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <ThumbsUp size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Likes Received</span>
              <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{stats.likesReceived}</h3>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem' }}>
            <div style={{ backgroundColor: 'var(--warning-light)', color: '#eab308', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <Award size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Score Ranking</span>
              <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{stats.contributionScore}</h3>
            </div>
          </div>
        </div>

        {/* User's Created Experiences */}
        <div>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            My Shared Experiences
          </h2>
          
          {posts.length === 0 ? (
            <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              You haven't shared any interview experiences yet. Share one to get contribution points!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {posts.map(post => (
                <div key={post._id} className="card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{post.title}</h4>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <strong>{post.company}</strong> ({post.role}) • {post.year}
                    </p>
                  </div>
                  
                  {/* Actions (Edit / Delete) */}
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      className="btn btn-secondary btn-icon" 
                      onClick={() => navigate(`/edit-post/${post._id}`)} 
                      title="Edit Experience"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button 
                      className="btn btn-secondary btn-icon" 
                      onClick={() => handleDeletePost(post._id)} 
                      title="Delete Experience"
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </section>

    </div>
  );
}
