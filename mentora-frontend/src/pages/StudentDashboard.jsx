import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/pages.css';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [student, setStudent] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/students/dashboard');
      setStudent(response.data.student);
      setStats(response.data.stats);
    } catch (err) {
      setError('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container"><p>Loading...</p></div>;
  }

  return (
    <div className="dashboard-container">
      <section className="welcome-section">
        <button className="back-btn" onClick={() => navigate(-1)} title="Go back">
          ← Back
        </button>
        <h1>Welcome, {user?.first_name}! 👋</h1>
        <p>Find and connect with expert mentors</p>
      </section>

      {error && <div className="error-message">{error}</div>}

      <section className="stats-section">
        <div className="stat-card">
          <div className="stat-icon">📧</div>
          <div className="stat-content">
            <h3>{stats?.contacts_sent || 0}</h3>
            <p>Mentors Contacted</p>
          </div>
        </div>
      </section>

      <section className="action-section">
        <div className="action-card">
          <h2>🔍 Find Your Mentor</h2>
          <p>Browse our collection of verified mentors</p>
          <Link to="/browse-mentors" className="btn btn-primary">
            Browse Mentors
          </Link>
        </div>

        <div className="action-card">
          <h2>💬 My Contacts</h2>
          <p>View mentors you've reached out to</p>
          <Link to="/my-contacts" className="btn btn-secondary">
            View Contacts
          </Link>
        </div>

        
      </section>

      <section className="tips-section">
        <h2>Tips for Finding the Right Mentor</h2>
        <ul>
          <li>Look for mentors with experience in your field of interest</li>
          <li>Check their hourly rate and expertise</li>
          <li>Read their bio to understand their approach</li>
          <li>Reach out with a clear, professional message</li>
          <li>Be open to feedback and ready to learn</li>
        </ul>
      </section>
    </div>
  );
};

export default StudentDashboard;
