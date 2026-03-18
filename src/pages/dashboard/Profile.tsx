import React, { useState, useEffect } from 'react';
import { User, Mail, Building2, Key, Calendar } from 'lucide-react';
import { API_BASE_URL } from '../../config';

interface UserProfile {
    name: string;
    email: string;
    role: string;
    departmentId?: { name: string };
    createdAt: string;
}

const Profile: React.FC = () => {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Update Details State
    const [name, setName] = useState('');
    const [isUpdatingDetails, setIsUpdatingDetails] = useState(false);
    const [detailsMessage, setDetailsMessage] = useState({ type: '', text: '' });

    // Change Password State
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/users/profile`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setProfile(data.data);
                setName(data.data.name);
            }
        } catch (error) {
            console.error("Failed to fetch profile:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateDetails = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        setIsUpdatingDetails(true);
        setDetailsMessage({ type: '', text: '' });

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/users/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: name.trim() })
            });
            
            const data = await response.json();
            if (data.success) {
                setDetailsMessage({ type: 'success', text: 'Profile updated successfully.' });
                // Update local storage so sidebar reflects new name
                const userString = localStorage.getItem('user');
                if (userString) {
                    const userObj = JSON.parse(userString);
                    userObj.name = name.trim();
                    localStorage.setItem('user', JSON.stringify(userObj));
                }
                fetchProfile();
            } else {
                setDetailsMessage({ type: 'error', text: data.message || 'Failed to update profile.' });
            }
        } catch (error) {
            console.error("Error updating profile:", error);
            setDetailsMessage({ type: 'error', text: 'An unexpected error occurred.' });
        } finally {
            setIsUpdatingDetails(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordMessage({ type: '', text: '' });

        if (newPassword !== confirmNewPassword) {
            setPasswordMessage({ type: 'error', text: 'New passwords do not match.' });
            return;
        }

        if (newPassword.length < 6) {
            setPasswordMessage({ type: 'error', text: 'New password must be at least 6 characters long.' });
            return;
        }

        setIsUpdatingPassword(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/users/change-password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ currentPassword, newPassword })
            });

            const data = await response.json();
            if (data.success) {
                setPasswordMessage({ type: 'success', text: 'Password changed successfully.' });
                setCurrentPassword('');
                setNewPassword('');
                setConfirmNewPassword('');
            } else {
                setPasswordMessage({ type: 'error', text: data.message || 'Failed to change password.' });
            }
        } catch (error) {
            console.error("Error changing password:", error);
            setPasswordMessage({ type: 'error', text: 'An unexpected error occurred.' });
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    if (isLoading) {
        return (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                Loading profile data...
            </div>
        );
    }

    if (!profile) {
        return (
            <div style={{ padding: '40px', textAlign: 'center', color: '#dc2626' }}>
                Failed to load profile data.
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '800px' }}>
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                    My Profile
                </h1>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                    Manage your personal account settings and password.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>
                
                {/* ---------- LEFT COLUMN: OVERVIEW & DETAILS ---------- */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    
                    {/* Overview Card */}
                    <div className="card">
                        <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ 
                                width: '64px', height: '64px', borderRadius: '50%', 
                                backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-color)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--primary-color)'
                            }}>
                                <User size={32} />
                            </div>
                            <div>
                                <h2 style={{ fontSize: '20px', fontWeight: 600, margin: '0 0 4px 0' }}>{profile.name}</h2>
                                <span style={{ 
                                    padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 500,
                                    backgroundColor: profile.role === 'Admin' ? '#fee2e2' : profile.role === 'HOD' ? '#fef3c7' : '#e0e7ff',
                                    color: profile.role === 'Admin' ? '#dc2626' : profile.role === 'HOD' ? '#d97706' : '#4f46e5'
                                }}>
                                    {profile.role}
                                </span>
                            </div>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                                <Mail size={16} />
                                <span>{profile.email}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                                <Building2 size={16} />
                                <span>{profile.departmentId?.name || 'No Department'}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
                                <Calendar size={16} />
                                <span>Joined {new Date(profile.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Update Details Form */}
                    <div className="card">
                        <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Account Details</h3>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <form onSubmit={handleUpdateDetails}>
                                {detailsMessage.text && (
                                    <div style={{ 
                                        padding: '12px', marginBottom: '16px', borderRadius: 'var(--radius-sm)', fontSize: '14px',
                                        backgroundColor: detailsMessage.type === 'error' ? '#fee2e2' : '#d1fae5',
                                        color: detailsMessage.type === 'error' ? '#dc2626' : '#059669',
                                        border: `1px solid ${detailsMessage.type === 'error' ? '#f87171' : '#34d399'}`
                                    }}>
                                        {detailsMessage.text}
                                    </div>
                                )}
                                
                                <div className="input-group">
                                    <label className="input-label" htmlFor="fullName">Full Name</label>
                                    <input
                                        type="text"
                                        id="fullName"
                                        required
                                        className="input-field"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label" htmlFor="emailAddr">Email Address <span style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: 400 }}>(Cannot be changed)</span></label>
                                    <input
                                        type="email"
                                        id="emailAddr"
                                        disabled
                                        className="input-field"
                                        value={profile.email}
                                        style={{ backgroundColor: 'var(--bg-main)', cursor: 'not-allowed' }}
                                    />
                                </div>
                                <button type="submit" className="btn-primary" disabled={isUpdatingDetails} style={{ width: '100%' }}>
                                    {isUpdatingDetails ? 'Saving...' : 'Save Changes'}
                                </button>
                            </form>
                        </div>
                    </div>

                </div>

                {/* ---------- RIGHT COLUMN: SECURITY ---------- */}
                <div>
                    <div className="card">
                        <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <Key size={20} color="var(--text-primary)" />
                            <h3 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Security</h3>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <form onSubmit={handleChangePassword}>
                                {passwordMessage.text && (
                                    <div style={{ 
                                        padding: '12px', marginBottom: '16px', borderRadius: 'var(--radius-sm)', fontSize: '14px',
                                        backgroundColor: passwordMessage.type === 'error' ? '#fee2e2' : '#d1fae5',
                                        color: passwordMessage.type === 'error' ? '#dc2626' : '#059669',
                                        border: `1px solid ${passwordMessage.type === 'error' ? '#f87171' : '#34d399'}`
                                    }}>
                                        {passwordMessage.text}
                                    </div>
                                )}

                                <div className="input-group">
                                    <label className="input-label" htmlFor="currentPassword">Current Password</label>
                                    <input
                                        type="password"
                                        id="currentPassword"
                                        required
                                        className="input-field"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label" htmlFor="newPassword">New Password</label>
                                    <input
                                        type="password"
                                        id="newPassword"
                                        required
                                        className="input-field"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label" htmlFor="confirmPassword">Confirm New Password</label>
                                    <input
                                        type="password"
                                        id="confirmPassword"
                                        required
                                        className="input-field"
                                        value={confirmNewPassword}
                                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                                    />
                                </div>
                                <button type="submit" className="btn-primary" disabled={isUpdatingPassword} style={{ width: '100%', backgroundColor: 'var(--text-primary)' }}>
                                    {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Profile;
