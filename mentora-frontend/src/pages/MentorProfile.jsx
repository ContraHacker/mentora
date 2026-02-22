import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/pages.css';

const MentorProfile = () => {
  const { mentorId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMentor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mentorId]);

  const fetchMentor = async () => {
    try {
      const response = await api.get(`/mentors/${mentorId}`);
      setMentor(response.data);
    } catch (err) {
      setError('Failed to load mentor profile');
    } finally {
      setLoading(false);
    }
  };

  const handleContactClick = (e) => {
    if (!isAuthenticated) {
      e.preventDefault();
      alert('Please login to contact this mentor');
      navigate('/login', { state: { from: `/mentor/${mentorId}` } });
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (error) return <div className="container error-message">{error}</div>;
  if (!mentor) return <div className="container"><p>Mentor not found</p></div>;

  return (
    <div className="mentor-profile-container">
      <button className="back-btn" onClick={() => navigate(-1)} title="Go back">
        ← Back
      </button>

      {/* Header Section */}
      <div className="mentor-profile-header">
        {mentor.profile_photo_url ? (
          <img 
            src={mentor.profile_photo_url} 
            alt={`${mentor.first_name} ${mentor.last_name}`}
            className="mentor-profile-photo"
          />
        ) : (
          <div className="mentor-profile-avatar">
            {mentor.first_name.charAt(0)}{mentor.last_name.charAt(0)}
          </div>
        )}
        <div className="mentor-profile-info">
          <h1>{mentor.first_name} {mentor.last_name}</h1>
          <p className="expertise-main">{mentor.expertise}</p>
          {mentor.city && <p className="location">📍 {mentor.city}</p>}
        </div>
      </div>

      {/* Profile Content */}
      <div className="mentor-profile-content">
        
        {/* Quick Stats */}
        <div className="profile-stats">
          {mentor.hourly_rate && (
            <div className="stat-card">
              <div className="stat-label">Hourly Rate</div>
              <div className="stat-value">₹{mentor.hourly_rate}</div>
            </div>
          )}
          {mentor.monthly_rate && (
            <div className="stat-card">
              <div className="stat-label">Monthly Rate</div>
              <div className="stat-value">₹{mentor.monthly_rate}</div>
            </div>
          )}
          {mentor.experience_years && (
            <div className="stat-card">
              <div className="stat-label">Experience</div>
              <div className="stat-value">{mentor.experience_years}+ Years</div>
            </div>
          )}
          {mentor.age && (
            <div className="stat-card">
              <div className="stat-label">Age</div>
              <div className="stat-value">{mentor.age}</div>
            </div>
          )}
        </div>

        {/* About Section */}
        {mentor.bio && (
          <section className="profile-section">
            <h2>About</h2>
            <p className="section-text">{mentor.bio}</p>
          </section>
        )}

        {/* Personal Info */}
        <section className="profile-section">
          <h2>Personal Information</h2>
          <div className="info-grid">
            {mentor.gender && (
              <div className="info-item">
                <span className="info-label">Gender</span>
                <span className="info-value">{mentor.gender}</span>
              </div>
            )}
            {mentor.age && (
              <div className="info-item">
                <span className="info-label">Age</span>
                <span className="info-value">{mentor.age}</span>
              </div>
            )}
            {mentor.city && (
              <div className="info-item">
                <span className="info-label">City</span>
                <span className="info-value">{mentor.city}</span>
              </div>
            )}
          </div>
        </section>

        {/* Education Section */}
        {(mentor.university || mentor.education) && (
          <section className="profile-section">
            <h2>Education</h2>
            <div className="info-grid">
              {mentor.university && (
                <div className="info-item">
                  <span className="info-label">University</span>
                  <span className="info-value">{mentor.university}</span>
                </div>
              )}
              {mentor.education && (
                <div className="info-item">
                  <span className="info-label">Degree/Program</span>
                  <span className="info-value">{mentor.education}</span>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Professional Info */}
        <section className="profile-section">
          <h2>Professional Details</h2>
          <div className="info-grid">
            {mentor.expertise && (
              <div className="info-item">
                <span className="info-label">Expertise</span>
                <span className="info-value">{mentor.expertise}</span>
              </div>
            )}
            {mentor.experience_years !== null && mentor.experience_years !== undefined && (
              <div className="info-item">
                <span className="info-label">Years of Experience</span>
                <span className="info-value">{mentor.experience_years}+ years</span>
              </div>
            )}
            {mentor.hourly_rate && (
              <div className="info-item">
                <span className="info-label">Hourly Rate</span>
                <span className="info-value">₹{mentor.hourly_rate}</span>
              </div>
            )}
            {mentor.monthly_rate && (
              <div className="info-item">
                <span className="info-label">Monthly Rate</span>
                <span className="info-value">₹{mentor.monthly_rate}</span>
              </div>
            )}
          </div>
        </section>

        {/* Resume & Documents */}
        {mentor.resume_url && (
          <section className="profile-section">
            <h2>Documents</h2>
            <a href={mentor.resume_url} target="_blank" rel="noopener noreferrer" className="resume-link">
              📄 View Resume
            </a>
          </section>
        )}

        {/* Social Media */}
        {(mentor.instagram_url || mentor.facebook_url) && (
          <section className="profile-section">
            <h2>Connect On Social</h2>
            <div className="social-links-grid">
              {mentor.instagram_url && (
                <a href={mentor.instagram_url} target="_blank" rel="noopener noreferrer" className="social-btn">
                  📱 Instagram
                </a>
              )}
              {mentor.facebook_url && (
                <a href={mentor.facebook_url} target="_blank" rel="noopener noreferrer" className="social-btn">
                  👥 Facebook
                </a>
              )}
            </div>
          </section>
        )}

        {/* Contact Section */}
        <section className="profile-section contact-section">
          <h2>Get in Touch</h2>
          {isAuthenticated && user?.role === 'student' ? (
            <Link to={`/contact-mentor/${mentor.id}`} className="btn btn-primary btn-lg">
              Send Message
            </Link>
          ) : !isAuthenticated ? (
            <button 
              onClick={() => navigate('/login')} 
              className="btn btn-primary btn-lg"
            >
              Login to Send Message
            </button>
          ) : (
            <p className="note-text">Only students can send messages to mentors</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default MentorProfile;
