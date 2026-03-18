import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, FileText, Clock, AlertTriangle } from 'lucide-react';
import { API_BASE_URL } from '../../config';

interface DiaryEntry {
    _id: string;
    date: string;
    subject: string;
    workType: string;
    hoursTaken: number;
    status: string;
    staffId: {
        name: string;
        email: string;
    };
    description?: string;
}

const HodDashboard: React.FC = () => {
    const [entries, setEntries] = useState<DiaryEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({ pending: 0, total: 0 });
    
    // Reject modal state
    const [rejectingEntryId, setRejectingEntryId] = useState<string | null>(null);
    const [remarks, setRemarks] = useState('');

    const fetchPendingEntries = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/diary/department/pending`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            
            if (data.success) {
                setEntries(data.data);
                setStats({
                    pending: data.data.length,
                    total: data.total || data.data.length
                });
            }
        } catch (error) {
            console.error("Failed to fetch HOD entries", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingEntries();
    }, []);

    const handleApprove = async (id: string) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/diary/${id}/approve`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                // Remove from pending list
                setEntries(prev => prev.filter(e => e._id !== id));
                setStats(prev => ({ ...prev, pending: prev.pending - 1 }));
            }
        } catch (error) {
            console.error("Failed to approve entry", error);
        }
    };

    const handleReject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!rejectingEntryId) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/diary/${rejectingEntryId}/reject`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ remarks })
            });
            
            if (response.ok) {
                // Remove from pending list
                setEntries(prev => prev.filter(e => e._id !== rejectingEntryId));
                setStats(prev => ({ ...prev, pending: prev.pending - 1 }));
                setRejectingEntryId(null);
                setRemarks('');
            }
        } catch (error) {
            console.error("Failed to reject entry", error);
        }
    };

    return (
        <div>
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                    Department Approvals
                </h1>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                    Review and manage staff diary entries
                </p>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '40px' }}>
                <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                        width: '48px', height: '48px', borderRadius: '12px',
                        backgroundColor: '#fef3c7', color: '#f59e0b',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <Clock size={24} />
                    </div>
                    <div>
                        <p style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)' }}>{stats.pending}</p>
                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)' }}>Pending Approvals</p>
                    </div>
                </div>

                <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                        width: '48px', height: '48px', borderRadius: '12px',
                        backgroundColor: '#e0e7ff', color: 'var(--primary-color)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <FileText size={24} />
                    </div>
                    <div>
                        <p style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)' }}>{stats.total}</p>
                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)' }}>Total Submissions</p>
                    </div>
                </div>
            </div>

            {/* Pending Entries Table */}
            <div className="card">
                <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Pending Entries</h2>
                </div>
                
                <div style={{ padding: '24px' }}>
                    {isLoading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                            Loading department entries...
                        </div>
                    ) : entries.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                            <CheckCircle size={48} style={{ color: '#10b981', marginBottom: '16px', opacity: 0.5 }} />
                            <p style={{ margin: 0, fontWeight: 500 }}>All caught up!</p>
                            <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>No pending diary entries require your approval.</p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'left' }}>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Staff Member</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Date</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Activity / Subject</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Type</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Hours</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500, textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {entries.map((entry) => (
                                    <tr key={entry._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                                        <td style={{ padding: '16px 0', fontWeight: 500, color: 'var(--text-primary)' }}>
                                            <div>{entry.staffId?.name || 'Unknown Staff'}</div>
                                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 400 }}>{entry.staffId?.email}</div>
                                        </td>
                                        <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>
                                            {new Date(entry.date).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '16px 0', color: 'var(--text-primary)' }}>
                                            {entry.subject}
                                            {entry.description && (
                                                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {entry.description}
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>{entry.workType}</td>
                                        <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>{entry.hoursTaken}h</td>
                                        <td style={{ padding: '16px 0', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                <button 
                                                    onClick={() => handleApprove(entry._id)}
                                                    style={{
                                                        padding: '6px 12px',
                                                        backgroundColor: '#d1fae5',
                                                        color: '#059669',
                                                        border: 'none',
                                                        borderRadius: 'var(--radius-sm)',
                                                        fontWeight: 500,
                                                        fontSize: '12px',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '4px'
                                                    }}
                                                >
                                                    <CheckCircle size={14} /> Approve
                                                </button>
                                                <button 
                                                    onClick={() => setRejectingEntryId(entry._id)}
                                                    style={{
                                                        padding: '6px 12px',
                                                        backgroundColor: '#fee2e2',
                                                        color: '#dc2626',
                                                        border: 'none',
                                                        borderRadius: 'var(--radius-sm)',
                                                        fontWeight: 500,
                                                        fontSize: '12px',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '4px'
                                                    }}
                                                >
                                                    <XCircle size={14} /> Reject
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Rejection Modal */}
            {rejectingEntryId && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(2px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 50, padding: '24px'
                }}>
                    <div className="card" style={{ width: '100%', maxWidth: '400px', padding: '24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', color: '#dc2626' }}>
                            <AlertTriangle size={24} />
                            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Reject Entry</h3>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
                            Please provide a reason for rejecting this entry so the staff member can correct it.
                        </p>
                        <form onSubmit={handleReject}>
                            <div className="input-group">
                                <label className="input-label" htmlFor="remarks">Remarks (Required)</label>
                                <textarea
                                    id="remarks"
                                    required
                                    rows={3}
                                    className="input-field"
                                    placeholder="E.g., Missing section details, invalid hours..."
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    style={{ resize: 'vertical' }}
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                                <button 
                                    type="button" 
                                    onClick={() => { setRejectingEntryId(null); setRemarks(''); }}
                                    style={{
                                        padding: '8px 16px', backgroundColor: 'transparent',
                                        border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)',
                                        color: 'var(--text-secondary)', fontWeight: 500, cursor: 'pointer'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    style={{
                                        padding: '8px 16px', backgroundColor: '#ef4444',
                                        border: 'none', borderRadius: 'var(--radius-sm)',
                                        color: 'white', fontWeight: 500, cursor: 'pointer'
                                    }}
                                >
                                    Confirm Rejection
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HodDashboard;
