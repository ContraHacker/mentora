import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/forms.css';

const MentorProfileSetup = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    bio: '',
    age: '',
    gender: '',
    expertise: '',
    experience_years: '',
    university: '',
    education: '',
    city: '',
    monthly_rate: '',
    hourly_rate: '',
    profile_photo_url: '',
    resume_url: '',
    instagram_url: '',
    facebook_url: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/mentors/profile');
      setFormData({
        bio: response.data.bio || '',
        age: response.data.age || '',
        gender: response.data.gender || '',
        expertise: response.data.expertise || '',
        experience_years: response.data.experience_years || '',
        university: response.data.university || '',
        education: response.data.education || '',
        city: response.data.city || '',
        monthly_rate: response.data.monthly_rate || '',
        hourly_rate: response.data.hourly_rate || '',
        profile_photo_url: response.data.profile_photo_url || '',
        resume_url: response.data.resume_url || '',
        instagram_url: response.data.instagram_url || '',
        facebook_url: response.data.facebook_url || ''
      });
    } catch (err) {
      // If profile doesn't exist yet, that's fine - they're creating it
      console.log('Creating new profile');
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

    // Validate required fields
    if (!formData.bio || !formData.expertise || !formData.city || !formData.education) {
      setError('Please fill in all required fields (Name, Bio, Expertise, City, Education)');
      return;
    }

    setSubmitting(true);
    try {
      // Clean up empty numeric fields - convert empty strings to null
      const submitData = {
        ...formData,
        age: formData.age ? formData.age : null,
        experience_years: formData.experience_years ? formData.experience_years : null,
        hourly_rate: formData.hourly_rate ? formData.hourly_rate : null,
        monthly_rate: formData.monthly_rate ? formData.monthly_rate : null
      };

      const response = await api.put('/mentors/profile', submitData);
      setSuccess('Profile updated successfully!');
      setTimeout(() => {
        navigate('/mentor-dashboard');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="auth-container">
      <button className="back-btn" onClick={() => navigate(-1)} title="Go back">
        ← Back
      </button>
      <div className="auth-card">
        <h1>Create Your Mentor Profile</h1>
        <p>Complete your profile to attract students</p>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit}>
          {/* Basic Information */}
          <h3 className="form-section-title">Basic Information</h3>

          <div className="form-row">
            <div className="form-group">
              <label>Age</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="e.g., 28"
                min="18"
                max="100"
              />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>City *</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Your city"
              required
            />
          </div>

          {/* Education */}
          <h3 className="form-section-title">Education</h3>

          <div className="form-group">
            <label>University/College</label>
            <input
              type="text"
              name="university"
              value={formData.university}
              onChange={handleChange}
              placeholder="e.g., IIT Delhi, MIT"
            />
          </div>

          <div className="form-group">
            <label>Education/Degree *</label>
            <input
              type="text"
              name="education"
              value={formData.education}
              onChange={handleChange}
              placeholder="e.g., B.Tech Computer Science, MBA, B.Sc Physics"
              required
            />
          </div>

          {/* Professional Information */}
          <h3 className="form-section-title">Professional Information</h3>

          <div className="form-group">
            <label>Preferred Subject/Expertise *</label>
            <input
              type="text"
              name="expertise"
              value={formData.expertise}
              onChange={handleChange}
              placeholder="e.g., Web Development, Data Science, UI Design"
              required
            />
          </div>

          <div className="form-group">
            <label>Years of Experience</label>
            <input
              type="number"
              name="experience_years"
              value={formData.experience_years}
              onChange={handleChange}
              placeholder="e.g., 5"
              min="0"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Monthly Rate (₹) (Optional)</label>
              <input
                type="number"
                name="monthly_rate"
                value={formData.monthly_rate}
                onChange={handleChange}
                placeholder="e.g., 5000"
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Hourly Rate (₹) (Optional)</label>
              <input
                type="number"
                name="hourly_rate"
                value={formData.hourly_rate}
                onChange={handleChange}
                placeholder="e.g., 500"
                min="0"
              />
            </div>
          </div>

          {/* Bio and Media */}
          <h3 className="form-section-title">About You</h3>

          <div className="form-group">
            <label>Bio *</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Share your professional background, achievements, and teaching philosophy..."
              rows="5"
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label>Profile Photo URL</label>
            <input
              type="url"
              name="profile_photo_url"
              value={formData.profile_photo_url}
              onChange={handleChange}
              placeholder="https://example.com/photo.jpg"
            />
          </div>

          <div className="form-group">
            <label>Resume URL (Optional)</label>
            <input
              type="url"
              name="resume_url"
              value={formData.resume_url}
              onChange={handleChange}
              placeholder="https://example.com/resume.pdf"
            />
          </div>

          {/* Social Media */}
          <h3 className="form-section-title">Social Media</h3>

          <div className="form-group">
            <label>Instagram URL</label>
            <input
              type="url"
              name="instagram_url"
              value={formData.instagram_url}
              onChange={handleChange}
              placeholder="https://instagram.com/yourprofile"
            />
          </div>

          <div className="form-group">
            <label>Facebook URL</label>
            <input
              type="url"
              name="facebook_url"
              value={formData.facebook_url}
              onChange={handleChange}
              placeholder="https://facebook.com/yourprofile"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting}
          >
            {submitting ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <p className="form-note">
          * Required fields. Your profile helps students understand your expertise and connect with you.
        </p>
      </div>
    </div>
  );
};

export default MentorProfileSetup;
