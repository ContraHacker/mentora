import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import SignUp from './pages/SignUp';
import LogIn from './pages/LogIn';
import StudentDashboard from './pages/StudentDashboard';
import BrowseMentors from './pages/BrowseMentors';
import MentorProfile from './pages/MentorProfile';
import ContactMentor from './pages/ContactMentor';
import MyContacts from './pages/MyContacts';
import MentorDashboard from './pages/MentorDashboard';
import MentorProfileSetup from './pages/MentorProfileSetup';
import PaymentPage from './pages/PaymentPage';
import ViewEnquiries from './pages/ViewEnquiries';
import AdminDashboard from './pages/AdminDashboard';
import ManageUsers from './pages/ManageUsers';
import ViewAllContacts from './pages/ViewAllContacts';

import './styles/index.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<LogIn />} />
              <Route path="/signup" element={<SignUp />} />

              {/* Public Routes - Browse Mentors */}
              <Route
                path="/browse-mentors"
                element={<BrowseMentors />}
              />
              <Route
                path="/mentor/:mentorId"
                element={<MentorProfile />}
              />

              {/* Student Routes */}
              <Route
                path="/student-dashboard"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/contact-mentor/:mentorId"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <ContactMentor />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-contacts"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <MyContacts />
                  </ProtectedRoute>
                }
              />

              {/* Mentor Routes */}
              <Route
                path="/mentor-dashboard"
                element={
                  <ProtectedRoute allowedRoles={['mentor']}>
                    <MentorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mentor-profile-setup"
                element={
                  <ProtectedRoute allowedRoles={['mentor']}>
                    <MentorProfileSetup />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payment"
                element={
                  <ProtectedRoute allowedRoles={['mentor']}>
                    <PaymentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/enquiries"
                element={
                  <ProtectedRoute allowedRoles={['mentor']}>
                    <ViewEnquiries />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin-dashboard"
                element={
                  <ProtectedRoute allowedRoles={['super_admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin-users"
                element={
                  <ProtectedRoute allowedRoles={['super_admin']}>
                    <ManageUsers />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin-contacts"
                element={
                  <ProtectedRoute allowedRoles={['super_admin']}>
                    <ViewAllContacts />
                  </ProtectedRoute>
                }
              />

              {/* 404 Route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
