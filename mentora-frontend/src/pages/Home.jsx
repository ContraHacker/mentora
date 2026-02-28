import { useEffect, useState } from 'react';
import { LuChevronRight } from 'react-icons/lu';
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
      <section className="hero-section px-4">

        <div className='relative max-w-max mx-auto'>
          <h1 className='text-center text-4xl text-white leading-[3rem] tracking-tight font-semibold drop-shadow-sm'>
            The Simplest Way to Find Tutors Near You
          </h1>
            <img src="/crown.png" alt="Crown Icon" className="inline-block w-16 h-16 absolute -top-12 -left-4 -rotate-12" />
        </div>

        <h2 className='text-center text-xl text-gray-100 mt-8'>
          Connect with expert tutors in your city and get help with your studies.
        </h2>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
          <Link to="/browse-mentors" className="bg-white text-green-900 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 text-center transition relative shadow-sm border-2 border-gray-100">
            Browse Available Tutors
            <span className='absolute text-white bg-red-600 rounded-full px-2 py-1 text-xs -top-1 -right-3 animate-bounce'>6 Available</span>
          </Link>
          <Link to="/signup" className="bg-green-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 text-center transition underline shadow-sm border-2 border-green-700">
            Join as a Tutor
          </Link>
        </div>

        <ul className="text-white mt-12 space-y-4 text-lg">
          <li className='flex items-center gap-x-2 leading-snug'><LuChevronRight className="size-6 text-yellow-300" />Connect with experienced tutors in your city.</li>
          <li className='flex items-center gap-x-2 leading-snug'><LuChevronRight className="size-6 text-yellow-300" />Get contact information on your favorite chat app.</li>
          <li className='flex items-center gap-x-2 leading-snug'><LuChevronRight className="size-6 text-yellow-300" />Completely free for students! Just sign up and look for tutors.</li>
        </ul>

        <div className='w-64 border-b-4 border-double h-1 mx-auto mt-8' />
        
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
