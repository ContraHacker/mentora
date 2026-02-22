import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../styles/pages.css';

const ViewEnquiries = () => {
  const navigate = useNavigate();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterStatus, setFilterStatus] = useState('all');
  const [expandedMessage, setExpandedMessage] = useState(null);

  useEffect(() => {
    fetchEnquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filterStatus]);

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/mentors/enquiries?page=${page}&per_page=10`);
      let items = response.data.enquiries || [];
      
      // Filter by status if not 'all'
      if (filterStatus !== 'all') {
        items = items.filter(e => e.status === filterStatus);
      }
      
      setEnquiries(items);
      setTotalPages(response.data.pages || 1);
      setError('');
    } catch (err) {
      setError('Failed to load enquiries');
      setEnquiries([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (enquiryId) => {
    try {
      await api.post(`/mentors/enquiries/${enquiryId}/mark-read`);
      fetchEnquiries();
    } catch (err) {
      setError('Failed to update enquiry');
    }
  };

  const handleMarkAsReplied = async (enquiryId) => {
    try {
      await api.post(`/mentors/enquiries/${enquiryId}/mark-replied`);
      fetchEnquiries();
    } catch (err) {
      setError('Failed to update enquiry');
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="dashboard-container">
          <p>Loading enquiries...</p>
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
          <h1>Student Enquiries 💬</h1>
          <p>Messages from students interested in learning from you</p>
        </section>

        {error && <div className="error-message">{error}</div>}

        {/* Filter */}
        <div className="filter-section">
          <label htmlFor="status-filter">Filter by Status:</label>
          <select
            id="status-filter"
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPage(1);
            }}
            className="filter-select"
          >
            <option value="all">All Enquiries</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
          </select>
        </div>

        {/* Enquiries List */}
        {enquiries.length > 0 ? (
          <div className="enquiries-table-container">
            <table className="enquiries-table">
              <thead>
                <tr>
                  <th className="index-column">#</th>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((enquiry, index) => (
                  <tr key={enquiry.id} className={`enquiry-row ${enquiry.status}`}>
                    <td className="index-column">
                      <strong>{(page - 1) * 10 + index + 1}</strong>
                    </td>
                    <td className="student-name">
                      <strong>{enquiry.student_name}</strong>
                    </td>
                    <td className="student-email">
                      <a href={`mailto:${enquiry.student_email}`}>{enquiry.student_email}</a>
                    </td>
                    <td className="student-phone">
                      {enquiry.student_phone ? (
                        <a href={`tel:${enquiry.student_phone}`} className="phone-link">
                          {enquiry.student_phone}
                        </a>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="message-preview">
                      <span>{enquiry.message.substring(0, 50)}...</span>
                      <button
                        className="btn-view-message"
                        onClick={() => setExpandedMessage(enquiry)}
                        title="View full message"
                      >
                        👁
                      </button>
                    </td>
                    <td className="status-cell">
                      <span className={`status-badge ${enquiry.status}`}>
                        {enquiry.status === 'sent' && '📨 New'}
                        {enquiry.status === 'read' && '📖 Read'}
                        {enquiry.status === 'replied' && '✅ Replied'}
                      </span>
                    </td>
                    <td className="date-cell">
                      {new Date(enquiry.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: '2-digit'
                      })}
                    </td>
                    <td className="actions-cell">
                      <div className="action-buttons">
                        {enquiry.status === 'sent' && (
                          <button
                            className="btn-action btn-read"
                            onClick={() => handleMarkAsRead(enquiry.id)}
                            title="Mark as read"
                          >
                            ✓
                          </button>
                        )}
                        {enquiry.status !== 'replied' && (
                          <button
                            className="btn-action btn-reply"
                            onClick={() => handleMarkAsReplied(enquiry.id)}
                            title="Mark as replied"
                          >
                            ↩
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>😎 No enquiries yet. Share your profile to attract students!</p>
          </div>
        )}

        {/* Message Modal */}
        {expandedMessage && (
          <div className="modal-overlay" onClick={() => setExpandedMessage(null)}>
            <div className="modal-content message-modal" onClick={(e) => e.stopPropagation()}>
              <button 
                className="modal-close" 
                onClick={() => setExpandedMessage(null)}
                title="Close"
              >
                ✕
              </button>
              <h2>Full Message</h2>
              <div className="message-sender-info">
                <p><strong>From:</strong> {expandedMessage.student_name} ({expandedMessage.student_email})</p>
                {expandedMessage.student_phone && <p><strong>Phone:</strong> {expandedMessage.student_phone}</p>}
                <p><strong>Date:</strong> {new Date(expandedMessage.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}</p>
              </div>
              <div className="message-body">
                <p>{expandedMessage.message}</p>
              </div>
            </div>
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

export default ViewEnquiries;
