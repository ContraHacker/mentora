import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../styles/pages.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [pendingMentors, setPendingMentors] = useState([]);
  const [rejectReason, setRejectReason] = useState('');
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, mentorsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/pending-mentors')
      ]);
      setStats(statsRes.data);
      setPendingMentors(mentorsRes.data.mentors);
    } catch (err) {
      setError('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveMentor = async (mentorId) => {
    try {
      await api.post(`/admin/mentors/${mentorId}/approve`);
      setPendingMentors(pendingMentors.filter(m => m.id !== mentorId));
      setStats(prev => ({
        ...prev,
        pending_mentors: prev.pending_mentors - 1,
        approved_mentors: prev.approved_mentors + 1
      }));
    } catch (err) {
      setError('Failed to approve mentor');
    }
  };

  const handleRejectMentor = async (mentorId) => {
    if (!rejectReason.trim()) {
      setError('Please provide a rejection reason');
      return;
    }

    try {
      await api.post(`/admin/mentors/${mentorId}/reject`, {
        reason: rejectReason
      });
      setPendingMentors(pendingMentors.filter(m => m.id !== mentorId));
      setRejectReason('');
      setSelectedMentor(null);
      setError('');
    } catch (err) {
      setError('Failed to reject mentor');
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="admin-dashboard-container">
      <section className="admin-header">
        <button className="back-btn" onClick={() => navigate(-1)} title="Go back">
          ← Back
        </button>
        <h1>Admin Dashboard</h1>
        <p>Manage mentors, students, and platform</p>
      </section>

      {error && <div className="error-message">{error}</div>}

      {/* Statistics */}
      {stats && (
        <section className="stats-grid">
          
          <div className="stat-box">
            <h3>Total Mentors</h3>
            <p className="stat-number">{stats.total_mentors}</p>
          </div>
          <div className="stat-box">
            <h3>Total Students</h3>
            <p className="stat-number">{stats.total_students}</p>
          </div>
          <div className="stat-box">
            <h3>Pending Approvals</h3>
            <p className="stat-number alert">{stats.pending_mentors}</p>
          </div>
          <div className="stat-box">
            <h3>Approved Mentors</h3>
            <p className="stat-number">{stats.approved_mentors}</p>
          </div>
          
        </section>
      )}

      {/* Pending Mentor Approvals */}
      <section className="admin-section">
        <h2>Pending Mentor Approvals ({pendingMentors.length})</h2>

        {pendingMentors.length === 0 ? (
          <p className="no-data">No pending approvals</p>
        ) : (
          <div className="mentors-table">
            {pendingMentors.map((mentor) => (
              <div key={mentor.id} className="mentor-approval-card">
                <div className="mentor-info">
                  <h4>{mentor.first_name} {mentor.last_name}</h4>
                  <p>Email: {mentor.email}</p>
                  <p>Expertise: {mentor.expertise}</p>
                  <p>Experience: {mentor.experience_years} years</p>
                  <p>Bio: {mentor.bio ? mentor.bio.substring(0, 100) + '...' : 'Not provided'}</p>
                </div>

                <div className="approval-actions">
                  {selectedMentor === mentor.id ? (
                    <div className="reject-form">
                      <textarea
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Enter rejection reason..."
                      ></textarea>
                      <button
                        onClick={() => handleRejectMentor(mentor.id)}
                        className="btn btn-danger"
                      >
                        Confirm Reject
                      </button>
                      <button
                        onClick={() => setSelectedMentor(null)}
                        className="btn btn-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => handleApproveMentor(mentor.id)}
                        className="btn btn-success"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => setSelectedMentor(mentor.id)}
                        className="btn btn-danger"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Quick Links */}
      <section className="admin-section">
        <h2>Management</h2>
        <div className="admin-links">
          <a href="/admin-users" className="btn btn-secondary ">
            Manage All Users
          </a>
          
          <a href="/admin-contacts" className="btn btn-secondary ">
            View All Contacts
          </a>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
