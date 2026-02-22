import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../styles/pages.css';

const MyContacts = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchContacts();
  }, [page]);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/students/contacts?page=${page}&per_page=10`);
      setContacts(response.data.contacts || []);
      setTotalPages(response.data.pages || 1);
      setError('');
    } catch (err) {
      setError('Failed to load contacts');
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="dashboard-container">
          <p>Loading contacts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="dashboard-container">
        {/* Header */}
        <section className="welcome-section">
          <button className="back-btn" onClick={() => navigate(-1)} title="Go back">
            ← Back
          </button>
          <h1>My Contacts 📧</h1>
          <p>Messages you've sent to mentors</p>
        </section>

        {error && <div className="error-message">{error}</div>}

        {/* Contacts List */}
        {contacts.length > 0 ? (
          <div className="contacts-list">
            {contacts.map((contact) => (
              <div key={contact.id} className="contact-card">
                <div className="contact-header">
                  <div className="contact-to">
                    <h3>{contact.mentor_name}</h3>
                    <p className="contact-email">{contact.mentor_email}</p>
                  </div>
                  <div className="contact-meta">
                    <p className="contact-date">
                      {new Date(contact.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                <div className="contact-message">
                  <p>{contact.message}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>💭 No contacts sent yet. Browse and contact mentors to get started!</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button
              className="btn btn-secondary"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
            >
              ← Previous
            </button>
            <span className="page-info">
              Page {page} of {totalPages}
            </span>
            <button
              className="btn btn-secondary"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyContacts;
