import React from 'react';
import { Bell, Search } from 'lucide-react';

const Topbar: React.FC = () => {
    // Get user from local storage safely
    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : { name: 'Staff Member', role: 'Staff' };

    return (
        <header style={{
            height: '64px',
            backgroundColor: 'var(--bg-card)',
            boxShadow: 'var(--shadow-navbar)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 32px',
            position: 'sticky',
            top: 0,
            zIndex: 10
        }}>
            <div style={{ position: 'relative', width: '300px' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                    type="text"
                    placeholder="Search entries..."
                    style={{
                        width: '100%',
                        padding: '10px 16px 10px 40px',
                        backgroundColor: 'var(--bg-main)',
                        border: 'none',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '14px',
                        outline: 'none',
                        color: 'var(--text-primary)'
                    }}
                />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <button style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <Bell size={20} />
                    <span style={{
                        position: 'absolute',
                        top: '-2px',
                        right: '-2px',
                        width: '8px',
                        height: '8px',
                        backgroundColor: 'var(--secondary-color)',
                        borderRadius: '50%'
                    }}></span>
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '1px solid var(--border-color)', paddingLeft: '24px' }}>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</p>
                        <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>{user.role}</p>
                    </div>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--primary-color)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 600,
                        fontSize: '16px'
                    }}>
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Topbar;
