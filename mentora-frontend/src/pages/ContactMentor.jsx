import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../styles/forms.css';

const ContactMentor = () => {
  const { mentorId } = useParams();
  const navigate = useNavigate();
  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    message: '',
    phone: ''
  });

  useEffect(() => {
    fetchMentor();
  }, [mentorId]);

  const fetchMentor = async () => {
    try {
      const response = await api.get(`/mentors/${mentorId}`);
      setMentor(response.data);
    } catch (err) {
      setError('Failed to load mentor details');
    } finally {
      setLoading(false);
    }
  };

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
    setSuccess('');

    if (!formData.message.trim()) {
      setError('Please write a message');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/students/contact-mentor', {
        mentor_id: parseInt(mentorId),
        message: formData.message,
        phone: formData.phone
      });

      setSuccess('Message sent successfully! The mentor will see your contact info.');
      setTimeout(() => {
        navigate('/browse-mentors');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (error && !mentor) return <div className="container error-message">{error}</div>;

  return (
    <div className="auth-container">
      <button className="back-btn" onClick={() => navigate(-1)} title="Go back">
        ← Back
      </button>
      <div className="auth-card">
        <h1>Contact {mentor?.first_name}</h1>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Your Message *</label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Tell the mentor about yourself, your goals, and what you'd like to learn..."
              rows="6"
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label>Your Phone (Optional)</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 XXXXXXXXXX"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting}
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>

        <p className="form-note">
          Note: Your email will be shared with the mentor so they can contact you directly.
        </p>
      </div>
    </div>
  );
};

export default ContactMentor;
