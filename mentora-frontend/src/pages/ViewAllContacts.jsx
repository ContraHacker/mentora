import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../styles/pages.css';

const ViewAllContacts = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalContacts, setTotalContacts] = useState(0);
  
  const [filters, setFilters] = useState({
    searchTerm: '',
    status: '',
    mentor: '',
    email: '',
    startDate: '',
    endDate: ''
  });
  
  const [selectedContact, setSelectedContact] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchContacts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filters.status]);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        per_page: 15,
        ...(filters.status && { status: filters.status })
      });
      
      const res = await api.get(`/admin/contacts?${params}`);
      setContacts(res.data.contacts);
      setTotalPages(res.data.pages);
      setTotalContacts(res.data.total);
      setError('');
    } catch (err) {
      setError('Failed to load contacts');
      console.error(err);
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

  const handleViewDetails = (contact) => {
    setSelectedContact(contact);
    setShowDetailsModal(true);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'read':
        return 'read';
      case 'replied':
        return 'replied';
      case 'sent':
        return 'sent';
      default:
        return 'sent';
    }
  };

  const getStatusDisplay = (status) => {
    switch(status) {
      case 'read':
        return '👁 Read';
      case 'replied':
        return '✅ Replied';
      case 'sent':
        return '📨 New';
      default:
        return status;
    }
  };

  const filteredContacts = contacts.filter(contact => {
    const matchSearch = contact.student_name.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      contact.student_email.toLowerCase().includes(filters.searchTerm.toLowerCase());
    
    const matchMentor = !filters.mentor || 
      contact.mentor_name.toLowerCase().includes(filters.mentor.toLowerCase());
    
    const matchEmail = !filters.email || 
      contact.student_email.toLowerCase().includes(filters.email.toLowerCase());
    
    const contactDate = new Date(contact.created_at);
    const matchStartDate = !filters.startDate || 
      contactDate >= new Date(filters.startDate);
    
    const matchEndDate = !filters.endDate || 
      contactDate <= new Date(filters.endDate + 'T23:59:59');
    
    return matchSearch && matchMentor && matchEmail && matchStartDate && matchEndDate;
  });

  if (loading && contacts.length === 0) {
    return <div className="container"><p>Loading contacts...</p></div>;
  }

  return (
    <div className="admin-dashboard-container">
      <section className="admin-header">
        <button className="back-btn" onClick={() => navigate(-1)} title="Go back">
          ← Back
        </button>
        <h1>All Student-Mentor Contacts</h1>
        <p>Manage and view all student inquiries</p>
      </section>

      {error && <div className="error-message">{error}</div>}

      {/* Filters */}
      <section className="admin-section">
        <div className="filters-container">
          <div className="filter-group">
            <label>Search by Name/Email</label>
            <input
              type="text"
              name="searchTerm"
              placeholder="Enter student name or email..."
              value={filters.searchTerm}
              onChange={handleFilterChange}
            />
          </div>
          
          <div className="filter-group">
            <label>Filter by Status</label>
            <select name="status" value={filters.status} onChange={handleFilterChange}>
              <option value="">All Statuses</option>
              <option value="sent">New</option>
              <option value="read">Read</option>
              <option value="replied">Replied</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Filter by Mentor</label>
            <input
              type="text"
              name="mentor"
              placeholder="Mentor name..."
              value={filters.mentor}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-group">
            <label>Filter by Email</label>
            <input
              type="email"
              name="email"
              placeholder="Student email..."
              value={filters.email}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-group">
            <label>Start Date</label>
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-group">
            <label>End Date</label>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
            />
          </div>
        </div>
      </section>

      {/* Contacts Table */}
      <section className="admin-section">
        <div className="section-header">
          <h2>Contacts ({totalContacts})</h2>
          <p className="section-subtitle">Showing {filteredContacts.length} of {totalContacts} contacts</p>
        </div>

        {filteredContacts.length === 0 ? (
          <p className="no-data">No contacts found matching your filters</p>
        ) : (
          <div className="enquiries-table-container">
            <table className="enquiries-table">
              <thead>
                <tr>
                  <th className="index-column">#</th>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Mentor Name</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredContacts.map((contact, index) => (
                  <tr key={contact.id} className={`enquiry-row ${contact.status}`}>
                    <td className="index-column">
                      <strong>{(currentPage - 1) * 15 + index + 1}</strong>
                    </td>
                    <td className="student-name">
                      <strong>{contact.student_name}</strong>
                    </td>
                    <td className="student-email">
                      <a href={`mailto:${contact.student_email}`}>{contact.student_email}</a>
                    </td>
                    <td className="student-phone">
                      {contact.student_phone ? (
                        <a href={`tel:${contact.student_phone}`} className="phone-link">
                          {contact.student_phone}
                        </a>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="mentor-name">
                      <strong>{contact.mentor_name}</strong>
                    </td>
                    <td className="message-preview">
                      <span>{contact.message.substring(0, 50)}...</span>
                      <button
                        className="btn-view-message"
                        onClick={() => handleViewDetails(contact)}
                        title="View full message"
                      >
                        👁
                      </button>
                    </td>
                    <td className="status-cell">
                      <span className={`status-badge ${contact.status}`}>
                        {getStatusDisplay(contact.status)}
                      </span>
                    </td>
                    <td className="date-cell">
                      {new Date(contact.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: '2-digit'
                      })}
                    </td>
                    <td className="actions-cell">
                      <button
                        className="btn-action btn-view"
                        onClick={() => handleViewDetails(contact)}
                        title="View details"
                      >
                        →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="btn btn-secondary"
            >
              ← Previous
            </button>
            <span className="page-info">Page {currentPage} of {totalPages}</span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="btn btn-secondary"
            >
              Next →
            </button>
          </div>
        )}
      </section>

      {/* Contact Details Modal */}
      {showDetailsModal && selectedContact && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content message-modal" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close" 
              onClick={() => setShowDetailsModal(false)}
              title="Close"
            >
              ✕
            </button>
            <h2>Contact Details</h2>
            
            <div className="contact-details-section">
              <h3>Student Information</h3>
              <div className="details-grid">
                <div>
                  <label>Name:</label>
                  <p>{selectedContact.student_name}</p>
                </div>
                <div>
                  <label>Email:</label>
                  <p>
                    <a href={`mailto:${selectedContact.student_email}`}>
                      {selectedContact.student_email}
                    </a>
                  </p>
                </div>
                {selectedContact.student_phone && (
                  <div>
                    <label>Phone:</label>
                    <p>
                      <a href={`tel:${selectedContact.student_phone}`}>
                        {selectedContact.student_phone}
                      </a>
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="contact-details-section">
              <h3>Mentor Information</h3>
              <div className="details-grid">
                <div>
                  <label>Name:</label>
                  <p>{selectedContact.mentor_name}</p>
                </div>
              </div>
            </div>

            <div className="contact-details-section">
              <h3>Status & Date</h3>
              <div className="details-grid">
                <div>
                  <label>Status:</label>
                  <p>
                    <span className={`status-badge ${selectedContact.status}`}>
                      {getStatusDisplay(selectedContact.status)}
                    </span>
                  </p>
                </div>
                <div>
                  <label>Date:</label>
                  <p>{new Date(selectedContact.created_at).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</p>
                </div>
              </div>
            </div>

            <div className="contact-details-section">
              <h3>Full Message</h3>
              <div className="message-body">
                <p>{selectedContact.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewAllContacts;
