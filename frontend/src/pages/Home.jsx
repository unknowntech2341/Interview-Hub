import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import useDebounce from '../hooks/useDebounce';
import PostCard from '../components/PostCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import Avatar from "react-avatar";
import { 
  Search, 
  TrendingUp, 
  Award, 
  Clock, 
  ArrowRight,
  Sparkles,
  Building2
} from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  // Search and suggestions state
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Posts listing state
  const [posts, setPosts] = useState([]);
  const [featuredPosts, setFeaturedPosts] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('newest'); // newest, popular, package-desc
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch featured posts (top liked)
  const fetchFeaturedAndLeaderboard = async () => {
    try {
      // Fetch leaderboard
      const leaderboardRes = await api.get('/users/leaderboard');
      setLeaderboard(leaderboardRes.data.data);

      // Fetch featured posts (sort by popular, page size 3)
      const featuredRes = await api.get('/posts?sort=popular&limit=3');
      setFeaturedPosts(featuredRes.data.data);
    } catch (err) {
      console.error('Error fetching dashboard components:', err);
    }
  };

  // Fetch experiences
  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/posts?page=${page}&limit=6&sort=${sort === 'newest' ? 'createdAt' : sort}`);
      setPosts(res.data.data);
      setTotalPages(res.data.pages);
    } catch (err) {
      console.error('Error fetching experiences:', err);
    } finally {
      setLoading(false);
    }
  };

  // Autocomplete search suggestions
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!debouncedSearch || debouncedSearch.trim().length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const res = await api.get(`/posts?search=${debouncedSearch}&limit=5`);
        setSuggestions(res.data.suggestions || []);
      } catch (err) {
        console.error('Error fetching suggestions:', err);
      }
    };
    fetchSuggestions();
  }, [debouncedSearch]);

  useEffect(() => {
    fetchFeaturedAndLeaderboard();
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [page, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/posts?search=${encodeURIComponent(searchTerm)}`);
    }
  };

  // List of top/trending companies
  const trendingCompanies = [
    { name: 'Google', count: '12 Posts' },
    { name: 'Microsoft', count: '9 Posts' },
    { name: 'Amazon', count: '15 Posts' },
    { name: 'Meta', count: '6 Posts' },
    { name: 'TCS', count: '24 Posts' },
    { name: 'Infosys', count: '18 Posts' }
  ];

    const getUserColor = (name = "User") => {
  const colors = [
    "#6366f1", // purple
    "#3b82f6", // blue
    "#10b981", // green
    "#f59e0b", // orange
    "#ef4444", // red
    "#ec4899", // pink
    "#06b6d4"  // cyan
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash += name.charCodeAt(i);
  }

  return colors[hash % colors.length];
};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      
      {/* Hero Search Section */}
      <section style={{
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(217, 70, 239, 0.05) 100%)',
        padding: '3rem 2rem',
        borderRadius: 'var(--radius-lg)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid var(--border-color)'
      }}>
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '30%', height: '50%', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 60%)', filter: 'blur(40px)' }}></div>
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '30%', height: '50%', background: 'radial-gradient(circle, rgba(217, 70, 239, 0.15) 0%, transparent 60%)', filter: 'blur(40px)' }}></div>

        <h1 style={{ fontSize: '2.75rem', fontWeight: '800', marginBottom: '1rem', letterSpacing: '-1px' }}>
          Crack Your Dream <span className="gradient-text">Placements</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
          Explore, bookmark, and discuss real interview experiences shared by students who cracked leading tech companies.
        </p>

        {/* Search Bar with Autocomplete Suggestions */}
        <form onSubmit={handleSearchSubmit} style={{ position: 'relative', maxWidth: '600px', margin: '0 auto', zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', padding: '0.5rem 1rem', border: '1.5px solid var(--border-color)', boxShadow: 'var(--shadow-md)' }}>
            <Search size={20} style={{ color: 'var(--text-muted)', marginRight: '0.75rem' }} />
            <input 
              type="text" 
              placeholder="Search by company, role, tags..." 
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              style={{ flex: 1, padding: '0.5rem 0', fontSize: '1rem', background: 'none', border: 'none' }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
              Search
            </button>
          </div>

          {/* Autocomplete Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div 
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
                marginTop: '0.5rem',
                textAlign: 'left',
                overflow: 'hidden'
              }}
              onMouseLeave={() => setShowSuggestions(false)}
            >
              {suggestions.map((sug, idx) => (
                <div 
                  key={idx}
                  onClick={() => {
                    setSearchTerm(sug.value);
                    setShowSuggestions(false);
                    navigate(`/company/${sug.value.toLowerCase()}`);
                  }}
                  style={{
                    padding: '0.75rem 1.25rem',
                    cursor: 'pointer',
                    borderBottom: idx < suggestions.length - 1 ? '1px solid var(--border-color)' : 'none',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                  className="suggestion-item"
                >
                  <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{sug.value}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{sug.type}</span>
                </div>
              ))}
            </div>
          )}
        </form>
      </section>

      {/* Trending Companies Section */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
          <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Trending Companies</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
          {trendingCompanies.map((company, index) => (
            <Link 
              key={index} 
              to={`/company/${company.name.toLowerCase()}`}
              className="card" 
              style={{
                padding: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                textDecoration: 'none'
              }}
            >
              <div style={{
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                padding: '0.5rem',
                borderRadius: 'var(--radius-sm)'
              }}>
                <Building2 size={24} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)' }}>{company.name}</h4>
                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{company.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Main Grid: Featured / Latest Posts & Leaderboard Sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr', gap: '2rem' }}>
        
        {/* Left Column: Post Lists */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Featured Posts (Trending) */}
          {featuredPosts.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <Sparkles size={20} style={{ color: 'var(--accent)' }} />
                <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Featured Experiences</h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                {featuredPosts.map(post => (
                  <PostCard key={post._id} post={post} />
                ))}
              </div>
            </div>
          )}

          {/* Latest Posts & Sorting */}
          <div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '1.25rem',
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '0.75rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={20} style={{ color: 'var(--primary)' }} />
                <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Latest Experiences</h2>
              </div>
              
              {/* Sorting Tabs */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                  onClick={() => { setSort('newest'); setPage(1); }}
                  className={`btn ${sort === 'newest' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                >
                  Newest
                </button>
                <button 
                  onClick={() => { setSort('popular'); setPage(1); }}
                  className={`btn ${sort === 'popular' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                >
                  Popular
                </button>
                <button 
                  onClick={() => { setSort('package-desc'); setPage(1); }}
                  className={`btn ${sort === 'package-desc' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                >
                  Highest CTC
                </button>
              </div>
            </div>

            {/* Posts Grid */}
            {loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.25rem' }}>
                <CardSkeleton />
                <CardSkeleton />
              </div>
            ) : posts.length === 0 ? (
              <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No interview experiences found.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {posts.map(post => (
                  <PostCard key={post._id} post={post} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
                <button 
                  disabled={page === 1}
                  onClick={() => setPage(prev => prev - 1)}
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  Prev
                </button>
                <span style={{ display: 'flex', alignItems: 'center', px: '1rem', fontWeight: '600' }}>
                  Page {page} of {totalPages}
                </span>
                <button 
                  disabled={page === totalPages}
                  onClick={() => setPage(prev => prev + 1)}
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Leaderboard Sidebar */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Leaderboard Card */}
          <div className="card" style={{ height: 'fit-content' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <Award size={20} style={{ color: '#eab308' }} />
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Contributors</h3>
            </div>
            
            {leaderboard.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center' }}>No statistics loaded yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {leaderboard.map((userObj, idx) => (
                  <div key={userObj._id} style={{ display: 'flex', alignItems: 'center', justify: 'space-between' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      {/* Avatar */}
                  <div
  style={{
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: getUserColor(userObj?.name || "User"),
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: "18px"
  }}
>
  {(userObj?.name || "U").charAt(0).toUpperCase()}
</div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700' }}>{userObj.name}</h4>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{userObj.postsCount} experiences shared</span>
                      </div>
                    </div>
                    
                    {/* Position badge / Score */}
                    <div style={{ textAlign: 'right' }}>
                      <span style={{
                        fontSize: '0.8rem',
                        fontWeight: '800',
                        color: idx === 0 ? '#eab308' : idx === 1 ? '#94a3b8' : idx === 2 ? '#b45309' : 'var(--text-secondary)',
                        backgroundColor: idx < 3 ? 'var(--primary-light)' : 'transparent',
                        padding: idx < 3 ? '2px 8px' : '0',
                        borderRadius: '4px'
                      }}>
                        #{idx + 1}
                      </span>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '2px' }}>{userObj.score} pts</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

    </div>
  );
}
