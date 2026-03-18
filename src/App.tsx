import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardLayout from './components/layout/DashboardLayout';
import StaffDashboard from './pages/dashboard/StaffDashboard';
import HodDashboard from './pages/dashboard/HodDashboard';
import StaffEntries from './pages/dashboard/StaffEntries';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import Profile from './pages/dashboard/Profile';
import Reports from './pages/dashboard/Reports';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Protected Dashboard Routes */}
                <Route path="/dashboard" element={<DashboardLayout />}>
                    <Route path="staff" element={<StaffDashboard />} />
                    <Route path="staff/entries" element={<StaffEntries />} />
                    <Route path="hod" element={<HodDashboard />} />
                    <Route path="admin" element={<AdminDashboard />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="reports" element={<Reports />} />
                </Route>

                {/* Default redirect to login for undefined routes */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
