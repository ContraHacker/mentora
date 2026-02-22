import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/navbar.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" >
      <div className="footer-container">
        <div className="footer-content">
          {/* Brand Section */}
          <div className="footer-section">
            <h3>🎓 Mentora</h3>
            <p>Connecting ambitious learners with industry experts to accelerate career growth worldwide.</p>
            <div className="social-icons">
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" title="LinkedIn" className="social-icon">in</a>
              <a href="mailto:support@mentora.com" target="_blank" rel="noopener noreferrer" title="Gmail" className="social-icon">📧</a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" title="Facebook" className="social-icon">f</a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" title="Instagram" className="social-icon">📷</a>
            </div>
          </div>

          {/* For Students */}
          <div className="footer-section">
            <h4>For Students</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/browse-mentors">Find Mentors</Link></li>
              <li><Link to="/about">How It Works</Link></li>
              <li><a href="#pricing">Pricing</a></li>
              <li><a href="#stories">Success Stories</a></li>
            </ul>
          </div>

          {/* For Mentors */}
          <div className="footer-section">
            <h4>For Mentors</h4>
            <ul>
              <li><a href="#become">Become a Mentor</a></li>
              <li><a href="#dashboard">Mentor Dashboard</a></li>
              <li><a href="#resources">Resources</a></li>
              <li><a href="#guidelines">Mentor Guidelines</a></li>
              <li><a href="#earn">Earn & Grow</a></li>
            </ul>
          </div>

          {/* Company */}
          <div className="footer-section">
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><a href="#blog">Blog</a></li>
              <li><a href="#careers">Careers</a></li>
              <li><a href="#press">Press</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>

          {/* Legal & Support */}
          <div className="footer-section">
            <h4>Support</h4>
            <ul>
              <li><a href="mailto:support@mentora.com">📧 Contact Support</a></li>
              <li><a href="#help">Help Center</a></li>
              <li><a href="#privacy">Privacy Policy</a></li>
              <li><a href="#terms">Terms of Service</a></li>
              <li><a href="#community">Community Guidelines</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-divider"></div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <p>&copy; {currentYear} Mentora. All rights reserved.</p>
          <div className="footer-bottom-links">
            <a href="#privacy">Privacy</a>
            <span>•</span>
            <a href="#terms">Terms</a>
            <span>•</span>
            <a href="#cookies">Cookies</a>
            <span>•</span>
            <a href="#accessibility">Accessibility</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
