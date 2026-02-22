import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon"></span>
          Mentora
        </Link>

        <button className="mobile-menu-btn" onClick={toggleMobileMenu}>
          <span className="hamburger"></span>
          <span className="hamburger"></span>
          <span className="hamburger"></span>
        </button>

        <div className={`nav-menu ${mobileMenuOpen ? 'active' : ''}`}>
          {!user ? (
            <>
              <Link to="/" className="nav-link">
                Home
              </Link>
              <Link to="/browse-mentors" className="nav-link">
                Browse Mentors
              </Link>
              <Link to="/about" className="nav-link">
                About
              </Link>
              <Link to="/login" className="nav-link login-btn">
                Login
              </Link>
             
            </>
          ) : (
            <>
              

              {user.role === 'student' && (
                <>
                  <Link to="/" className="nav-link">
                    Home
                  </Link>
                  <Link to="/about" className="nav-link">
                About
              </Link>
                  <Link to="/browse-mentors" className="nav-link">
                    Browse Mentors
                  </Link>
                  <Link to="/student-dashboard" className="nav-link">
                    Dashboard
                  </Link>
                </>
              )}

              {user.role === 'mentor' && (
                <>
                  <Link to="/" className="nav-link">
                    Home
                  </Link>
                  <Link to="/about" className="nav-link">
                About
              </Link>
                  <Link to="/browse-mentors" className="nav-link">
                    Browse Mentors
                  </Link>
                  <Link to="/mentor-dashboard" className="nav-link">
                  Dashboard
                  </Link>
                  <Link to="/enquiries" className="nav-link">
                    Messages
                  </Link>
                </>
              )}

              {user.role === 'super_admin' && (
                <>
                  <Link to="/" className="nav-link">
                      Home
                  </Link>
                  <Link to="/about" className="nav-link">
                About
              </Link>
                  <Link to="/admin-dashboard" className="nav-link">
                    Admin Panel
                  </Link>
                  <Link to="/browse-mentors" className="nav-link">
                    Browse Mentors
                  </Link>
                </>
              )}

              <div className="user-menu">
                <span className="user-name">
                  {user.first_name} {user.last_name}
                </span>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
