import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { 
  Bar, 
  Doughnut, 
  Line, 
  Pie 
} from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { BarChart3, TrendingUp, PieChart, Users, FileText, MessageSquare } from 'lucide-react';

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function AnalyticsDashboard() {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data.data);
      setLoading(false);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to fetch platform metrics', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="skeleton skeleton-title" style={{ width: '40%' }}></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          <div className="skeleton" style={{ height: '100px' }}></div>
          <div className="skeleton" style={{ height: '100px' }}></div>
          <div className="skeleton" style={{ height: '100px' }}></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div className="skeleton" style={{ height: '300px' }}></div>
          <div className="skeleton" style={{ height: '300px' }}></div>
        </div>
      </div>
    );
  }

  const { summary, difficulty, outcome, companies, tags, monthlyGrowth } = stats;

  // 1. Difficulty distribution chart data
  const difficultyData = {
    labels: ['Easy', 'Medium', 'Hard'],
    datasets: [
      {
        data: [difficulty.easy, difficulty.medium, difficulty.hard],
        backgroundColor: ['rgba(16, 185, 129, 0.75)', 'rgba(245, 158, 11, 0.75)', 'rgba(239, 68, 68, 0.75)'],
        borderColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderWidth: 2,
      },
    ],
  };

  // 2. Selection Rate data
  const selectionData = {
    labels: ['Selected', 'Rejected'],
    datasets: [
      {
        data: [outcome.selected, outcome['not-selected']],
        backgroundColor: ['rgba(16, 185, 129, 0.75)', 'rgba(239, 68, 68, 0.75)'],
        borderColor: ['#10b981', '#ef4444'],
        borderWidth: 2,
      },
    ],
  };

  // 3. Posts per Company data
  const companyData = {
    labels: companies.map(c => c.name),
    datasets: [
      {
        label: 'Experiences Shared',
        data: companies.map(c => c.count),
        backgroundColor: 'rgba(99, 102, 241, 0.75)',
        borderColor: '#6366f1',
        borderWidth: 2,
        borderRadius: 4,
      },
    ],
  };

  // 4. Popular Tags data
  const tagData = {
    labels: tags.map(t => t.name),
    datasets: [
      {
        label: 'Tag Frequency',
        data: tags.map(t => t.count),
        backgroundColor: 'rgba(217, 70, 239, 0.75)',
        borderColor: '#d946ef',
        borderWidth: 2,
        borderRadius: 4,
      },
    ],
  };

  // 5. Monthly Growth data
  const growthData = {
    labels: monthlyGrowth.map(g => g.month),
    datasets: [
      {
        label: 'Experiences Published',
        data: monthlyGrowth.map(g => g.count),
        fill: true,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.15)',
        tension: 0.3,
        borderWidth: 3,
        pointBackgroundColor: '#6366f1'
      },
    ],
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <BarChart3 size={28} style={{ color: 'var(--primary)' }} />
        <h1 style={{ fontSize: '1.75rem', margin: 0 }}>Platform Statistics & Analytics</h1>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
        
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
          <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <Users size={32} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Registered Students</span>
            <h2 style={{ fontSize: '2rem', margin: 0 }}>{summary.totalUsers}</h2>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
          <div style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <FileText size={32} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Interview Logs</span>
            <h2 style={{ fontSize: '2rem', margin: 0 }}>{summary.totalPosts}</h2>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
          <div style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <MessageSquare size={32} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Discussion Comments</span>
            <h2 style={{ fontSize: '2rem', margin: 0 }}>{summary.totalComments}</h2>
          </div>
        </div>

      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        {/* Posts per company Bar */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '6px' }}><TrendingUp size={18} /> Top Recruiters Posts</h3>
          <div style={{ position: 'relative', height: '260px' }}>
            <Bar data={companyData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Monthly growth Line */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '6px' }}><TrendingUp size={18} /> Platform Publication Growth</h3>
          <div style={{ position: 'relative', height: '260px' }}>
            <Line data={growthData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Difficulty Distribution Doughnut */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '6px' }}><PieChart size={18} /> Difficulty Split</h3>
          <div style={{ position: 'relative', height: '260px', display: 'flex', justifyContent: 'center' }}>
            <Doughnut data={difficultyData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Selection rate Pie */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '6px' }}><PieChart size={18} /> Selection Rates</h3>
          <div style={{ position: 'relative', height: '260px', display: 'flex', justifyContent: 'center' }}>
            <Pie data={selectionData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>

      </div>

      {/* Popular Tags Horizontal Bar */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h3 style={{ fontSize: '1.15rem' }}>Popular Preparation Sub-Topics</h3>
        <div style={{ position: 'relative', height: '260px' }}>
          <Bar 
            data={tagData} 
            options={{ 
              indexAxis: 'y', 
              responsive: true, 
              maintainAspectRatio: false 
            }} 
          />
        </div>
      </div>

    </div>
  );
}
