import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  ShieldAlert, 
  User, 
  Trash2, 
  UserCog, 
  BarChart, 
  CheckSquare, 
  ShieldCheck 
} from 'lucide-react';

export default function AdminDashboard() {
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);

  // Fetch users list and platform stats
  const fetchDashboardData = async () => {
    try {
      const usersRes = await api.get('/admin/users');
      setUsers(usersRes.data.data);

      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data.data.summary);
      
      setLoading(false);
    } catch (err) {
      addToast(err.response?.data?.message || 'Access denied / Fetch failed', 'error');
      navigate('/');
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Update a user's role
  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/promote/${userId}`, { role: newRole });
      addToast(`User role updated to ${newRole}`, 'success');
      // Update local state
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update role', 'error');
    }
  };

  // Delete a user
  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This will remove all their shared posts and comments!')) {
      try {
        await api.delete(`/admin/users/${userId}`);
        addToast('User deleted successfully', 'success');
        setUsers(prev => prev.filter(u => u._id !== userId));
      } catch (err) {
        addToast(err.response?.data?.message || 'Failed to delete user', 'error');
      }
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="skeleton skeleton-title" style={{ width: '40%' }}></div>
        <div className="skeleton" style={{ height: '200px' }}></div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldAlert size={28} style={{ color: 'var(--primary)' }} />
          <h1 style={{ fontSize: '1.75rem', margin: 0 }}>Admin Dashboard</h1>
        </div>
        
        {/* Navigation actions */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => navigate('/analytics')} className="btn btn-primary" style={{ display: 'flex', gap: '4px', fontSize: '0.85rem' }}>
            <BarChart size={16} /> Platform Analytics
          </button>
          <button onClick={() => navigate('/moderator')} className="btn btn-secondary" style={{ display: 'flex', gap: '4px', fontSize: '0.85rem' }}>
            <ShieldCheck size={16} /> Content Moderation
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Registered Accounts</span>
            <h2 style={{ fontSize: '2rem', margin: '4px 0 0' }}>{stats.totalUsers}</h2>
          </div>
          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Interview Posts</span>
            <h2 style={{ fontSize: '2rem', margin: '4px 0 0' }}>{stats.totalPosts}</h2>
          </div>
          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Comments Moderated</span>
            <h2 style={{ fontSize: '2rem', margin: '4px 0 0' }}>{stats.totalComments}</h2>
          </div>
        </div>
      )}

      {/* User Management Section */}
      <div className="card" style={{ padding: '2rem', overflowX: 'auto' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>Registered Users Management</h2>

        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <th style={{ padding: '0.75rem 0.5rem' }}>User Profile</th>
              <th style={{ padding: '0.75rem 0.5rem' }}>Email</th>
              <th style={{ padding: '0.75rem 0.5rem' }}>Joined Date</th>
              <th style={{ padding: '0.75rem 0.5rem' }}>Role Level</th>
              <th style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                
                {/* Profile Name & Avatar */}
                <td style={{ padding: '1rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <img 
                    src={u.avatar} 
                    alt={u.name} 
                    style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                    onError={(e) => { e.target.src = 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg'; }}
                  />
                  <div>
                    <strong style={{ display: 'block' }}>{u.name}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {u._id}</span>
                  </div>
                </td>

                {/* Email */}
                <td style={{ padding: '1rem 0.5rem' }}>{u.email}</td>

                {/* Joined */}
                <td style={{ padding: '1rem 0.5rem' }}>
                  {new Date(u.createdAt).toLocaleDateString()}
                </td>

                {/* Role Selector dropdown */}
                <td style={{ padding: '1rem 0.5rem' }}>
                  <select 
                    value={u.role} 
                    onChange={(e) => handleRoleChange(u._id, e.target.value)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-primary)',
                      fontWeight: '600',
                      textTransform: 'capitalize'
                    }}
                  >
                    <option value="student">Student</option>
                    <option value="moderator">Moderator</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>

                {/* Actions */}
                <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                  <button 
                    onClick={() => handleDeleteUser(u._id)}
                    className="btn btn-secondary btn-icon"
                    style={{ color: 'var(--danger)', display: 'inline-flex' }}
                    title="Delete Account"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
