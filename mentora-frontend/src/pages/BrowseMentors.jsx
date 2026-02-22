import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/pages.css';

const BrowseMentors = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [filters, setFilters] = useState({
    search: '',
    city: '',
    gender: ''
  });

  useEffect(() => {
    fetchMentors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filters]);

  const fetchMentors = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        search: filters.search,
        city: filters.city,
        gender: filters.gender
      };
      const response = await api.get('/mentors/approved', { params });
      setMentors(response.data.mentors);
      setTotalPages(response.data.pages);
    } catch (err) {
      setError('Failed to load mentors');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleContactClick = (e, mentorId) => {
    if (!isAuthenticated) {
      e.preventDefault();
      alert('Please login or sign up to contact mentors');
      navigate('/login');
    }
  };

  return (
    <div className="browse-container">
      <section className="browse-header">
        <h1>Find Your Ideal Mentor</h1>
        <p>Connect with expert mentors to guide your career</p>
      </section>

      {!isAuthenticated && (
        <div className="login-prompt-banner">
          <div className="prompt-content">
            <span className="prompt-icon">👋</span>
            <div className="prompt-text">
              <strong>Want to connect with a mentor?</strong>
              <p>Sign up or log in to send messages and start your mentoring journey</p>
            </div>
            <div className="prompt-buttons">
              <button onClick={() => navigate('/login')} className="btn btn-primary">
                Login
              </button>
              <button onClick={() => navigate('/signup')} className="btn btn-secondary">
                Sign Up
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="browse-content">
        {/* Filters Sidebar */}
        <aside className="filters-sidebar">
          <h3>Filters</h3>

          <div className="filter-group">
            <label>Search by Name/Expertise</label>
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="e.g., JavaScript, Design"
            />
          </div>

          <div className="filter-group">
            <label>City</label>
            <input
              type="text"
              name="city"
              value={filters.city}
              onChange={handleFilterChange}
              placeholder="e.g., Aligarh, Delhi"
            />
          </div>

          <div className="filter-group">
            <label>Gender</label>
            <select
              name="gender"
              value={filters.gender}
              onChange={handleFilterChange}
            >
              <option value="">All</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <button onClick={fetchMentors} className="btn btn-primary btn-block">
            Apply Filters
          </button>
        </aside>

        {/* Mentors Grid */}
        <main className="mentors-grid">
          {error && <div className="error-message">{error}</div>}

          {loading ? (
            <p>Loading mentors...</p>
          ) : mentors.length === 0 ? (
            <p>No mentors found. Try adjusting your filters.</p>
          ) : (
            <>
              <>
                {mentors.map((mentor) => (
                  <div key={mentor.id} className="mentor-card">
                    <div className="mentor-avatar">
                      {mentor.first_name.charAt(0)}{mentor.last_name.charAt(0)}
                    </div>
                    <h3 className="mentor-name">{mentor.first_name} {mentor.last_name}</h3>
                    
                    {mentor.gender && <p className="mentor-detail"><strong>Gender:</strong> {mentor.gender}</p>}
                    {mentor.city && <p className="mentor-detail"><strong>Location:</strong> {mentor.city}</p>}
                    {mentor.university && <p className="mentor-detail"><strong>University:</strong> {mentor.university}</p>}
                    {mentor.experience_years && <p className="mentor-detail"><strong>Experience:</strong> {mentor.experience_years}+ years</p>}

                    <div className="mentor-actions">
                      <Link to={`/mentor/${mentor.id}`} className="btn btn-primary btn-sm">
                        View Profile
                      </Link>
                      {isAuthenticated && user?.role === 'student' ? (
                        <Link to={`/contact-mentor/${mentor.id}`} className="btn btn-primary btn-sm">
                          Contact
                        </Link>
                      ) : (
                        <button 
                          onClick={() => navigate('/login')} 
                          className="btn btn-primary btn-sm"
                          title="Login to contact this mentor"
                        >
                          Contact
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="btn btn-secondary"
                  >
                    Previous
                  </button>
                  <span>Page {currentPage} of {totalPages}</span>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="btn btn-secondary"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default BrowseMentors;
