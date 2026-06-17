import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import DarkModeToggle from './DarkModeToggle';
import { 
  Home, 
  Bookmark, 
  User, 
  LogOut, 
  Bell, 
  LogIn, 
  PlusCircle, 
  LayoutDashboard,
  ShieldCheck,
  Menu,
  X,
  FileText
} from 'lucide-react';

export default function Navbar() {
  const { user, logoutUser, isAdmin, isModerator } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  const dropdownRef = useRef(null);

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await api.get('/notifications');
      const data = res.data.data;
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.isRead).length);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll notifications every 45 seconds (lightweight live updates)
      const interval = setInterval(fetchNotifications, 45000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Handle clicking outside notifications dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logoutUser();
    addToast('Logged out successfully', 'success');
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
      addToast('Marked all as read', 'success');
    } catch (err) {
      console.error('Error marking notifications read:', err);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="navbar-logo" onClick={() => setMobileMenuOpen(false)}>
          <span>Interview</span>Hub
        </Link>

        {/* Desktop Navigation Links */}
        <ul className="navbar-links">
          <li>
            <NavLink to="/" className={({ active }) => `navbar-link ${active ? 'active' : ''}`} end>
              <Home size={18} /> Home
            </NavLink>
          </li>
          
          {user && (
            <>
              <li>
                <NavLink to="/bookmarks" className={({ active }) => `navbar-link ${active ? 'active' : ''}`}>
                  <Bookmark size={18} /> Bookmarks
                </NavLink>
              </li>
              <li>
                <NavLink to="/create-post" className={({ active }) => `navbar-link ${active ? 'active' : ''}`}>
                  <PlusCircle size={18} /> Share Exp
                </NavLink>
              </li>
              {isModerator() && (
                <li>
                  <NavLink 
                    to={isAdmin() ? "/admin" : "/moderator"} 
                    className={({ active }) => `navbar-link ${active ? 'active' : ''}`}
                  >
                    {isAdmin() ? <ShieldCheck size={18} /> : <LayoutDashboard size={18} />} 
                    Dashboard
                  </NavLink>
                </li>
              )}
              <li>
                <NavLink to="/profile" className={({ active }) => `navbar-link ${active ? 'active' : ''}`}>
                  <User size={18} /> Profile
                </NavLink>
              </li>
            </>
          )}
        </ul>

        {/* Navbar Actions (Search, Dark Mode, Profile Dropdowns) */}
        <div className="navbar-actions">
          <DarkModeToggle />

          {user ? (
            <>
              {/* Notification Center */}
              <div style={{ position: 'relative' }} ref={dropdownRef}>
                <button 
                  className="btn-icon" 
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  style={{ position: 'relative', cursor: 'pointer' }}
                  aria-label="View notifications"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '0',
                      right: '0',
                      backgroundColor: 'var(--danger)',
                      color: 'white',
                      borderRadius: '50%',
                      width: '18px',
                      height: '18px',
                      fontSize: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold',
                      border: '2px solid var(--bg-secondary)'
                    }}>
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {notificationsOpen && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '40px',
                    width: '320px',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-lg)',
                    zIndex: 1000,
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 16px',
                      borderBottom: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-primary)'
                    }}>
                      <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>Notifications</span>
                      {unreadCount > 0 && (
                        <button 
                          onClick={markAllRead}
                          style={{
                            fontSize: '0.75rem',
                            color: 'var(--primary)',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    
                    <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map(notif => (
                          <div 
                            key={notif._id} 
                            onClick={() => {
                              setNotificationsOpen(false);
                              if (notif.relatedPost) navigate(`/post/${notif.relatedPost._id || notif.relatedPost}`);
                            }}
                            style={{
                              padding: '12px 16px',
                              borderBottom: '1px solid var(--border-color)',
                              cursor: 'pointer',
                              backgroundColor: notif.isRead ? 'transparent' : 'var(--primary-light)',
                              display: 'flex',
                              gap: '12px',
                              alignItems: 'flex-start',
                              transition: 'background-color 0.2s'
                            }}
                            className="notif-item"
                          >
                            <div style={{
                              color: notif.type === 'like' ? 'var(--danger)' : 'var(--primary)',
                              marginTop: '2px'
                            }}>
                              <FileText size={16} />
                            </div>
                            <div style={{ flex: 1 }}>
                              <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.4 }}>
                                {notif.message}
                              </p>
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                {new Date(notif.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Logout Button (Desktop) */}
              <button className="btn btn-secondary btn-icon" onClick={handleLogout} title="Log Out" style={{ display: 'flex', gap: '0.5rem' }}>
                <LogOut size={18} />
                <span style={{ fontSize: '0.9rem', fontWeight: '500' }} className="navbar-links">Logout</span>
              </button>
            </>
          ) : (
            <div className="navbar-links">
              <Link to="/login" className="btn btn-secondary" style={{ display: 'flex', gap: '0.5rem', padding: '0.5rem 1rem' }}>
                <LogIn size={16} /> Login
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                Register
              </Link>
            </div>
          )}

          {/* Hamburger Menu Toggle (Mobile) */}
          <button className="mobile-nav-toggle btn-icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div style={{
          position: 'fixed',
          top: 'var(--navbar-height)',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'var(--bg-secondary)',
          zIndex: 99,
          padding: '2rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          boxShadow: 'var(--shadow-lg)',
          animation: 'fade-in 0.2s ease'
        }}>
          <NavLink to="/" className="navbar-link" onClick={() => setMobileMenuOpen(false)}>
            <Home size={20} /> Home
          </NavLink>
          
          {user ? (
            <>
              <NavLink to="/bookmarks" className="navbar-link" onClick={() => setMobileMenuOpen(false)}>
                <Bookmark size={20} /> Bookmarks
              </NavLink>
              <NavLink to="/create-post" className="navbar-link" onClick={() => setMobileMenuOpen(false)}>
                <PlusCircle size={20} /> Share Experience
              </NavLink>
              {isModerator() && (
                <NavLink 
                  to={isAdmin() ? "/admin" : "/moderator"} 
                  className="navbar-link" 
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <ShieldCheck size={20} /> Admin Dashboard
                </NavLink>
              )}
              <NavLink to="/profile" className="navbar-link" onClick={() => setMobileMenuOpen(false)}>
                <User size={20} /> Profile
              </NavLink>
              <button className="btn btn-danger" onClick={handleLogout} style={{ marginTop: 'auto', width: '100%' }}>
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: 'auto' }}>
              <Link to="/login" className="btn btn-secondary" onClick={() => setMobileMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
