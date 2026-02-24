import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/pages.css';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const [mentors, setMentors] = useState([]);
  const [counters, setCounters] = useState({
    students: 0,
    mentors: 0,
    sessions: 0,
    success: 0
  });

  useEffect(() => {
    fetchRandomMentors();
    animateCounters();
  }, []);

  const fetchRandomMentors = async () => {
    try {
      const response = await api.get('/mentors/approved?page=1');
      const allMentors = response.data.mentors || [];
      // Get random 4 mentors
      const shuffled = [...allMentors].sort(() => Math.random() - 0.5).slice(0, 4);
      setMentors(shuffled);
    } catch (error) {
      console.log('Error fetching mentors:', error);
    }
  };

  const animateCounters = () => {
    const targetCounts = {
      students: 500,
      mentors: 100,
      sessions: 1000,
      success: 95
    };

    Object.keys(targetCounts).forEach(key => {
      let current = 0;
      const target = targetCounts[key];
      const increment = target / 50;

      const counter = setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(counter);
        }
        setCounters(prev => ({
          ...prev,
          [key]: Math.floor(current)
        }));
      }, 30);
    });
  };

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section" style={{
        backgroundImage: `linear-gradient(135deg, rgba(248, 249, 250, 0.7) 0%, rgba(232, 240, 254, 0.7) 100%), url('/hero-animation.gif')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}>
        <div className="hero-overlay">
          <div className="hero-left">
            <div className="hero-content">
              <h1 className="hero-title" style={{color: 'black'}}>Find Your Perfect Mentor...</h1>
              <p className="hero-subtitle">
                
              </p>
              <div className="hero-buttons">
              {!isAuthenticated ? (
                <>
                  <Link to="/signup" className="btn btn-primary btn-lg">
                    Become a Tutor
                  </Link>
                  <Link to="/browse-mentors" className="btn btn-outline btn-lg">
                    Browse Tutor
                  </Link>
                </>
              ) : user.role === 'student' ? (
                <>
                  <Link to="/browse-mentors" className="btn btn-primary btn-lg">
                    Find Your Tutor
                  </Link>
                  <Link to="/student-dashboard" className="btn btn-outline btn-lg">
                    Dashboard
                  </Link>
                </>
              ) : user.role === 'mentor' ? (
                <Link to="/mentor-dashboard" className="btn btn-primary btn-lg">
                  Your Dashboard
                </Link>
              ) : (
                <Link to="/admin-dashboard" className="btn btn-primary btn-lg">
                  Admin Panel
                </Link>
              )}
              </div>
            </div>
          </div>
          <div className="hero-right">
            <div className="hero-mission">
              <h2 className="mission-title">Our Mission</h2>
              <p className="mission-text">
                At Mentora, we believe that the right guidance can transform lives. Our mission is to bridge the gap between aspiring learners and experienced professionals, creating meaningful mentorship connections that empower students to unlock their full potential. Whether you're navigating your career path, mastering a new skill, or seeking expert advice — we're here to connect you with mentors who truly care about your growth.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <h2>How It Works</h2>
        <p className="section-subtitle">Get guidance from experts in just a few simple steps</p>
        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">1</div>
            <h3>Create Profile</h3>
            <p>Sign up and tell us about your goals and interests</p>
          </div>
          <div className="step-card">
            <div className="step-number">2</div>
            <h3>Browse Mentors</h3>
            <p>Explore profiles of verified experts in your field</p>
          </div>
          <div className="step-card">
            <div className="step-number">3</div>
            <h3>Connect</h3>
            <p>Send enquiry and get in touch with your mentor</p>
          </div>
          <div className="step-card">
            <div className="step-number">4</div>
            <h3>Learn & Grow</h3>
            <p>Receive guidance and achieve your career goals</p>
          </div>
        </div>
      </section>

      {/* Featured Mentors Section */}
      <section className="featured-mentors">
        <h2>Meet Our Mentors</h2>
        <p className="section-subtitle">Learn from the best in the industry</p>
        <div className="mentors-carousel">
          {mentors.length > 0 ? (
            mentors.map((mentor, index) => (
              <div key={mentor.id} className="mentor-card-home">
                <div className="mentor-avatar-home">
                  <div className="avatar-circle">
                    {mentor.first_name?.charAt(0).toUpperCase()}
                  </div>
                </div>
                <h3>{mentor.first_name} {mentor.last_name}</h3>
                <p className="expertise">{mentor.expertise || 'Expert Mentor'}</p>
                <p className="location">📍 {mentor.city || 'India'}</p>
                <div className="mentor-stats">
                  <span>⭐ {mentor.experience_years || 0}+ yrs</span>
                </div>
                
              </div>
            ))
          ) : (
            <div className="loading-placeholder">Loading mentors...</div>
          )}
        </div>
      </section>

      {/* Stats/Counters Section */}
      <section className="stats-section">
       
        <div className="stats-grid">
          <div className="stat-card">
            <h3 className="stat-number" style={{ color: 'white' }}>{counters.students}+</h3>
            <p style={{ color : 'white'}}>Students Found Perfect Tutors</p>
          </div>
          <div className="stat-card">
            <h3 className="stat-number" style={{ color: 'white' }}>{counters.mentors}+</h3>
            <p style={{ color : 'white'}}>Expert Tutors on Platform</p>
          </div>
          <div className="stat-card">
            <h3 className="stat-number" style={{ color: 'white' }}>{counters.sessions}+</h3>
            <p style={{ color : 'white'}}>Mentoring Sessions Completed</p>
          </div>
          <div className="stat-card">
            <h3 className="stat-number" style={{ color: 'white' }}>{counters.success}%</h3>
            <p style={{ color : 'white'}}>Success Rate</p>
          </div>
        </div>
      </section>

      {/* Student Reviews Section */}
      <section className="reviews-section">
        <h2>What Students Say</h2>
        <div className="reviews-grid">
          <div className="review-card">
            <div className="review-stars">⭐⭐⭐⭐⭐</div>
            <p className="review-text">
              "Mentora helped me transition into tech. My mentor was incredibly supportive and guided me through every step!"
            </p>
            <p className="review-author">— Sarah, Mumbai</p>
          </div>
          <div className="review-card">
            <div className="review-stars">⭐⭐⭐⭐⭐</div>
            <p className="review-text">
              "Found amazing mentors who believed in me. Got my promotion in 3 months with their guidance!"
            </p>
            <p className="review-author">— Arjun, Delhi</p>
          </div>
          <div className="review-card">
            <div className="review-stars">⭐⭐⭐⭐⭐</div>
            <p className="review-text">
              "Best investment for my career. My mentor's insights were invaluable and helped me grow professionally."
            </p>
            <p className="review-author">— Priya, Bangalore</p>
          </div>
          <div className="review-card">
            <div className="review-stars">⭐⭐⭐⭐⭐</div>
            <p className="review-text">
              "Highly recommended! The mentors are knowledgeable, responsive, and genuinely care about your growth."
            </p>
            <p className="review-author">— Rohan, Pune</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="cta-final">
          <h2>Ready to Start Your Journey?</h2>
          <p style ={{ color: 'white' }}>Join thousands of students learning from top mentors today</p>
          <Link to="/signup" className="btn btn-secondary btn-lg">
            Sign Up Now
          </Link>
        </section>
      )}
    </div>
  );
};

export default Home;
