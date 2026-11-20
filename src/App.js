import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/admin/Toast';
import './styles/global.css';
import Splash from './pages/Splash';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Home from './pages/Home';
import Browse from './pages/Browse';
import ResourceDetails from './pages/ResourceDetails';
import MyBookings from './pages/MyBookings';
import Notifications from './pages/Notifications';
import AdminDashboard from './pages/AdminDashboard';
import ManageResources from './pages/admin/ManageResources';
import ManageUsers from './pages/admin/ManageUsers';
import ManageBookings from './pages/admin/ManageBookings';
import ManageStudyRooms from './pages/admin/ManageStudyRooms';
import ManageCategories from './pages/admin/ManageCategories';
import SendNotification from './pages/admin/SendNotification';
import Navbar from './components/common/Navbar';

function App() {
    return (
        <AuthProvider>
            <ToastProvider>
                <Router>
                    <Routes>
                        <Route path="/" element={<Splash />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/home" element={<><Navbar /><Home /></>} />
                        <Route path="/browse" element={<><Navbar /><Browse /></>} />
                        <Route path="/resource/:id" element={<><Navbar /><ResourceDetails /></>} />
                        <Route path="/my-bookings" element={<><Navbar /><MyBookings /></>} />
                        <Route path="/notifications" element={<><Navbar /><Notifications /></>} />
                        <Route path="/admin" element={<><Navbar /><AdminDashboard /></>} />
                        <Route path="/admin/resources" element={<><Navbar /><ManageResources /></>} />
                        <Route path="/admin/users" element={<><Navbar /><ManageUsers /></>} />
                        <Route path="/admin/bookings" element={<><Navbar /><ManageBookings /></>} />
                        <Route path="/admin/study-rooms" element={<><Navbar /><ManageStudyRooms /></>} />
                        <Route path="/admin/categories" element={<><Navbar /><ManageCategories /></>} />
                        <Route path="/admin/notifications" element={<><Navbar /><SendNotification /></>} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </Router>
            </ToastProvider>
        </AuthProvider>
    );
}

export default App;