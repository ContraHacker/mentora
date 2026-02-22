import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../styles/pages.css';

const ManageUsers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [roleFilter, setRoleFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [userDetails, setUserDetails] = useState(null);
  
  const [editFormData, setEditFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    role: ''
  });

  const [editProfileData, setEditProfileData] = useState({});
  const [editingProfile, setEditingProfile] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [currentPage, roleFilter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        per_page: 10,
        ...(roleFilter && { role: roleFilter })
      });
      
      const res = await api.get(`/admin/users?${params}`);
      setUsers(res.data.users);
      setTotalPages(res.data.pages);
      setError('');
    } catch (err) {
      setError('Failed to load users');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserDetails = async (userId) => {
    try {
      const res = await api.get(`/admin/users/${userId}/details`);
      setUserDetails(res.data);
      setSelectedUser(userId);
      setShowDetailsModal(true);
    } catch (err) {
      setError('Failed to load user details');
    }
  };

  const handleEditClick = (user) => {
    setSelectedUser(user.id);
    setEditFormData({
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      role: user.role
    });
    
    if (userDetails) {
      if (user.role === 'mentor' && userDetails.mentor_profile) {
        setEditProfileData(userDetails.mentor_profile);
      } else if (user.role === 'student' && userDetails.student_profile) {
        setEditProfileData(userDetails.student_profile);
      }
    }
    
    setShowDetailsModal(false);
    setShowEditModal(true);
    setEditingProfile(false);
  };

  const handleUpdateUser = async () => {
    try {
      if (!editFormData.first_name || !editFormData.last_name || !editFormData.email) {
        setError('First name, last name, and email are required');
        return;
      }

      await api.put(`/admin/users/${selectedUser}`, editFormData);
      setSuccess('User updated successfully');
      setShowEditModal(false);
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update user');
    }
  };

  const handleUpdateProfile = async () => {
    try {
      if (!selectedUser) return;

      const user = users.find(u => u.id === selectedUser);
      
      if (user.role === 'mentor' && userDetails?.mentor_profile) {
        await api.put(`/admin/mentors/${userDetails.mentor_profile.id}/profile`, editProfileData);
      } else if (user.role === 'student' && userDetails?.student_profile) {
        await api.put(`/admin/students/${userDetails.student_profile.id}/profile`, editProfileData);
      }

      setSuccess('Profile updated successfully');
      setEditingProfile(false);
      fetchUserDetails(selectedUser);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      await api.delete(`/admin/users/${userId}`);
      setSuccess('User deleted successfully');
      setShowDetailsModal(false);
      setShowEditModal(false);
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter(user => 
    user.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRoleChange = (e) => {
    setRoleFilter(e.target.value);
    setCurrentPage(1);
  };

  if (loading && users.length === 0) {
    return <div className="container"><p>Loading users...</p></div>;
  }

  return (
    <div className="admin-dashboard-container">
      <section className="admin-header">
        <button className="back-btn" onClick={() => navigate(-1)} title="Go back">
          ← Back
        </button>
        <h1>Manage All Users</h1>
        <p>View, edit, and manage user profiles</p>
      </section>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* Filters */}
      <section className="admin-section">
        <div className="filters-container">
          <div className="filter-group">
            <label>Filter by Role:</label>
            <select value={roleFilter} onChange={handleRoleChange}>
              <option value="">All Users</option>
              <option value="mentor">Mentors</option>
              <option value="student">Students</option>
              <option value="super_admin">Admins</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Search:</label>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Users Table */}
      <section className="admin-section">
        <h2>Users ({filteredUsers.length})</h2>

        {filteredUsers.length === 0 ? (
          <p className="no-data">No users found</p>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.first_name} {user.last_name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge role-${user.role}`}>
                        {user.role === 'super_admin' ? 'Admin' : user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    </td>
                    <td>{new Date(user.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => fetchUserDetails(user.id)}
                      >
                        View
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        Delete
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
            >
              Previous
            </button>
            <span>Page {currentPage} of {totalPages}</span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* User Details Modal */}
      {showDetailsModal && userDetails && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>User Details</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>×</button>
            </div>

            <div className="modal-body">
              {/* User Basic Info */}
              <div className="details-section">
                <h3>Basic Information</h3>
                <div className="details-grid">
                  <div>
                    <label>First Name:</label>
                    <p>{userDetails.first_name}</p>
                  </div>
                  <div>
                    <label>Last Name:</label>
                    <p>{userDetails.last_name}</p>
                  </div>
                  <div>
                    <label>Email:</label>
                    <p>{userDetails.email}</p>
                  </div>
                  <div>
                    <label>Role:</label>
                    <p className={`role-badge role-${userDetails.role}`}>
                      {userDetails.role === 'super_admin' ? 'Admin' : userDetails.role.charAt(0).toUpperCase() + userDetails.role.slice(1)}
                    </p>
                  </div>
                  <div>
                    <label>Member Since:</label>
                    <p>{new Date(userDetails.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Mentor Profile */}
              {userDetails.role === 'mentor' && userDetails.mentor_profile && (
                <div className="details-section">
                  <h3>Mentor Profile</h3>
                  <div className="details-grid">
                    <div>
                      <label>Expertise:</label>
                      <p>{userDetails.mentor_profile.expertise || 'Not specified'}</p>
                    </div>
                    <div>
                      <label>Experience Years:</label>
                      <p>{userDetails.mentor_profile.experience_years || 'Not specified'}</p>
                    </div>
                    <div>
                      <label>Hourly Rate:</label>
                      <p>₹{userDetails.mentor_profile.hourly_rate || '0'}</p>
                    </div>
                    <div>
                      <label>Approval Status:</label>
                      <p className={`status-badge status-${userDetails.mentor_profile.approval_status}`}>
                        {userDetails.mentor_profile.approval_status.replace(/_/g, ' ').toUpperCase()}
                      </p>
                    </div>
                    <div className="full-width">
                      <label>Bio:</label>
                      <p>{userDetails.mentor_profile.bio || 'Not specified'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Student Profile */}
              {userDetails.role === 'student' && userDetails.student_profile && (
                <div className="details-section">
                  <h3>Student Profile</h3>
                  <div className="details-grid">
                    <div>
                      <label>Headline:</label>
                      <p>{userDetails.student_profile.headline || 'Not specified'}</p>
                    </div>
                    <div className="full-width">
                      <label>Bio:</label>
                      <p>{userDetails.student_profile.bio || 'Not specified'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowDetailsModal(false)}
              >
                Close
              </button>
              <button
                className="btn btn-primary"
                onClick={() => handleEditClick(userDetails)}
              >
                Edit User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingProfile ? 'Edit Profile' : 'Edit User'}</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>×</button>
            </div>

            <div className="modal-body">
              {!editingProfile ? (
                // Edit User Basic Info
                <div className="edit-form">
                  <div className="form-group">
                    <label>First Name:</label>
                    <input
                      type="text"
                      value={editFormData.first_name}
                      onChange={(e) => setEditFormData({...editFormData, first_name: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Name:</label>
                    <input
                      type="text"
                      value={editFormData.last_name}
                      onChange={(e) => setEditFormData({...editFormData, last_name: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Email:</label>
                    <input
                      type="email"
                      value={editFormData.email}
                      onChange={(e) => setEditFormData({...editFormData, email: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Role:</label>
                    <select
                      value={editFormData.role}
                      onChange={(e) => setEditFormData({...editFormData, role: e.target.value})}
                    >
                      <option value="student">Student</option>
                      <option value="mentor">Mentor</option>
                      <option value="super_admin">Admin</option>
                    </select>
                  </div>
                </div>
              ) : (
                // Edit Profile Data
                <div className="edit-form">
                  {editFormData.role === 'mentor' ? (
                    <>
                      <div className="form-group">
                        <label>Bio:</label>
                        <textarea
                          value={editProfileData.bio || ''}
                          onChange={(e) => setEditProfileData({...editProfileData, bio: e.target.value})}
                          rows="4"
                        />
                      </div>
                      <div className="form-group">
                        <label>Expertise:</label>
                        <input
                          type="text"
                          value={editProfileData.expertise || ''}
                          onChange={(e) => setEditProfileData({...editProfileData, expertise: e.target.value})}
                          placeholder="e.g., Python, Web Development, Data Science"
                        />
                      </div>
                      <div className="form-group">
                        <label>Years of Experience:</label>
                        <input
                          type="number"
                          value={editProfileData.experience_years || ''}
                          onChange={(e) => setEditProfileData({...editProfileData, experience_years: parseInt(e.target.value)})}
                        />
                      </div>
                      <div className="form-group">
                        <label>Hourly Rate (₹):</label>
                        <input
                          type="number"
                          value={editProfileData.hourly_rate || ''}
                          onChange={(e) => setEditProfileData({...editProfileData, hourly_rate: parseFloat(e.target.value)})}
                        />
                      </div>
                      <div className="form-group">
                        <label>Approval Status:</label>
                        <select
                          value={editProfileData.approval_status || ''}
                          onChange={(e) => setEditProfileData({...editProfileData, approval_status: e.target.value})}
                        >
                          <option value="pending_payment">Pending Payment</option>
                          <option value="pending_approval">Pending Approval</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="form-group">
                        <label>Headline:</label>
                        <input
                          type="text"
                          value={editProfileData.headline || ''}
                          onChange={(e) => setEditProfileData({...editProfileData, headline: e.target.value})}
                        />
                      </div>
                      <div className="form-group">
                        <label>Bio:</label>
                        <textarea
                          value={editProfileData.bio || ''}
                          onChange={(e) => setEditProfileData({...editProfileData, bio: e.target.value})}
                          rows="4"
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  if (editingProfile) {
                    setEditingProfile(false);
                  } else {
                    setShowEditModal(false);
                  }
                }}
              >
                {editingProfile ? 'Back' : 'Cancel'}
              </button>
              
              {!editingProfile && userDetails && 
                (userDetails.mentor_profile || userDetails.student_profile) && (
                <button
                  className="btn btn-info"
                  onClick={() => setEditingProfile(true)}
                >
                  Edit Profile Details
                </button>
              )}

              <button
                className="btn btn-primary"
                onClick={editingProfile ? handleUpdateProfile : handleUpdateUser}
              >
                {editingProfile ? 'Save Profile' : 'Save User Info'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
