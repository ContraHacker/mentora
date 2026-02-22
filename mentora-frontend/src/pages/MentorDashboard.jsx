import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/pages.css';

const MentorDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMentorProfile();
  }, []);

  const fetchMentorProfile = async () => {
    try {
      const response = await api.get('/mentors/profile');
      setMentor(response.data);
    } catch (err) {
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'status-approved';
      case 'pending_approval':
        return 'status-pending';
      case 'rejected':
        return 'status-rejected';
      default:
        return 'status-default';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending_payment':
        return 'Pending Payment - Complete your payment to proceed';
      case 'pending_approval':
        return 'Pending Approval - Your profile is under review';
      case 'approved':
        return 'Approved - Your profile is live and visible to students!';
      case 'rejected':
        return 'Rejected - Please review the reason and reapply';
      default:
        return status;
    }
  };

  return (
    <div className="dashboard-container">
      <section className="welcome-section">
        <button className="back-btn" onClick={() => navigate(-1)} title="Go back">
          ← Back
        </button>
        <h1>Welcome, {user?.first_name}! 👋</h1>
        <p>Manage your mentoring profile</p>
      </section>

      {error && <div className="error-message">{error}</div>}

      {mentor && (
        <>
          {/* Status Card */}
          <section className={`status-card ${getStatusColor(mentor.approval_status)}`}>
            <div className="status-header">
              <h2>Profile Status</h2>
              <span className="status-badge">{mentor.approval_status.toUpperCase()}</span>
            </div>
            <p>{getStatusText(mentor.approval_status)}</p>

            {mentor.approval_status === 'pending_payment' && (
              <Link to="/payment" className="btn btn-primary">
                Complete Payment
              </Link>
            )}

            {mentor.approval_status === 'rejected' && (
              <>
                <p className="rejection-reason">
                  <strong>Reason:</strong> {mentor.rejected_reason}
                </p>
                <Link to="/mentor-profile-setup" className="btn btn-primary">
                  Reapply
                </Link>
              </>
            )}
          </section>

          {/* Profile Info */}
          {mentor.approval_status !== 'pending_payment' && (
            <section className="profile-info-section">
              <h2>Your Profile</h2>
              <div className="profile-details">
                <div className="detail">
                  <label>Bio</label>
                  <p>{mentor.bio || 'Not provided'}</p>
                </div>
                <div className="detail">
                  <label>Expertise</label>
                  <p>{mentor.expertise || 'Not provided'}</p>
                </div>
                <div className="detail">
                  <label>Experience</label>
                  <p>{mentor.experience_years || 0} years</p>
                </div>
                <div className="detail">
                  <label>Hourly Rate</label>
                  <p>₹{mentor.hourly_rate || 0}</p>
                </div>
              </div>

              <Link to="/mentor-profile-setup" className="btn btn-secondary">
                Edit Profile
              </Link>
            </section>
          )}

          {/* Action Items */}
          <section className="action-section">
            {mentor.approval_status === 'approved' && (
              <>
                <div className="action-card">
                  <h3>💬 Student Inquiries</h3>
                  <p>View messages from students interested in learning from you</p>
                  <Link to="/enquiries" className="btn btn-secondary">
                    View Enquiries
                  </Link>
                </div>

                <div className="action-card">
                  <h3>📱 Your Social Links</h3>
                  <p>Students can contact you via these links</p>
                  <div className="social-display">
                    {mentor.instagram_url && <p>Instagram: Available</p>}
                    {mentor.facebook_url && <p>Facebook: Available</p>}
                  </div>
                </div>
              </>
            )}

            <div className="action-card">
              <h3>❓ Help & Support</h3>
              <p>Get help with your mentoring journey</p>
              <a href="mailto:support@mentora.com" className="btn btn-secondary">
                Contact Support
              </a>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default MentorDashboard;
