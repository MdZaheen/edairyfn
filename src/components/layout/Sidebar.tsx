import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, User, LogOut, BookOpen, ShieldAlert, BarChart3 } from 'lucide-react';

const Sidebar: React.FC = () => {
    const navigate = useNavigate();
    
    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : { role: 'Staff' };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const navLinkStyle = ({ isActive }: { isActive: boolean }) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        borderRadius: 'var(--radius-sm)',
        color: 'var(--text-secondary)',
        textDecoration: 'none',
        fontWeight: 500,
        backgroundColor: isActive ? 'var(--bg-main)' : 'transparent',
    });

    return (
        <aside style={{
            width: '280px',
            backgroundColor: 'var(--bg-sidebar)',
            borderRight: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            position: 'sticky',
            top: 0
        }}>
            <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{
                    backgroundColor: 'var(--primary-color)',
                    color: 'white',
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <BookOpen size={24} />
                </div>
                <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                    e-Diary
                </h2>
            </div>

            <nav style={{ padding: '24px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                
                {/* ---------- STAFF LINKS ---------- */}
                {user.role === 'Staff' && (
                    <>
                        <NavLink to="/dashboard/staff" end style={navLinkStyle}>
                            <LayoutDashboard size={20} />
                            Dashboard
                        </NavLink>
                        <NavLink to="/dashboard/staff/entries" style={navLinkStyle}>
                            <FileText size={20} />
                            My Entries
                        </NavLink>
                    </>
                )}

                {/* ---------- HOD LINKS ---------- */}
                {user.role === 'HOD' && (
                    <>
                        <NavLink to="/dashboard/hod" end style={navLinkStyle}>
                            <LayoutDashboard size={20} />
                            Department Overview
                        </NavLink>
                    </>
                )}

                {/* ---------- ADMIN LINKS ---------- */}
                {user.role === 'Admin' && (
                    <>
                        <NavLink to="/dashboard/admin" style={navLinkStyle}>
                            <ShieldAlert size={20} />
                            Admin Panel
                        </NavLink>
                    </>
                )}

                <NavLink to="/dashboard/reports" style={navLinkStyle}>
                    <BarChart3 size={20} />
                    Reports
                </NavLink>

                <NavLink to="/dashboard/profile" style={navLinkStyle}>
                    <User size={20} />
                    Profile
                </NavLink>
            </nav>

            <div style={{ padding: '24px 16px', borderTop: '1px solid var(--border-color)' }}>
                <button
                    onClick={handleLogout}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 16px',
                        width: '100%',
                        backgroundColor: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        fontWeight: 500,
                        cursor: 'pointer',
                        borderRadius: 'var(--radius-sm)',
                        transition: 'var(--transition-fast)'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                    <LogOut size={20} />
                    Logout
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
