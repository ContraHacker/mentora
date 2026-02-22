import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/forms.css';

const LogIn = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Email and password are required');
      return;
    }

    setLoading(true);
    try {
      const user = await login(formData.email, formData.password);

      // Redirect based on user role
      if (user.role === 'student') {
        navigate('/student-dashboard');
      } else if (user.role === 'mentor') {
        navigate('/mentor-dashboard');
      } else if (user.role === 'super_admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <button className="back-btn" onClick={() => navigate('/')} title="Go back to home">
        ← Back
      </button>
      <div className="auth-card">
        <h1>Welcome Back</h1>
        <p>Login to your Mentora account</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Password *</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Logging In...' : 'Login'}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/signup">Sign up here</Link>
        </p>

        {/* Demo Credentials */}
        <div className="demo-credentials">
          <p><strong>Demo Accounts:</strong></p>
          <p><small>Student: student@mentora.com / password123</small></p>
          <p><small>Mentor: mentor@mentora.com / password123</small></p>
          <p><small>Admin: admin@mentora.com / admin123</small></p>
        </div>
      </div>
    </div>
  );
};

export default LogIn;
