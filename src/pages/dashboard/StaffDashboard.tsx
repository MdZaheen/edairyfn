import React, { useState, useEffect } from 'react';
import { Plus, Clock, CheckCircle, XCircle, FileText } from 'lucide-react';
import AddEntryModal from '../../components/diary/AddEntryModal';
import { API_BASE_URL } from '../../config';

// Basic type definitions
interface DiaryEntry {
    _id: string;
    date: string;
    subject: string;
    hoursTaken: number;
    workType: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    approvedBy?: {
        name: string;
    };
    remarks?: string;
}

const StaffDashboard: React.FC = () => {
    const [entries, setEntries] = useState<DiaryEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });

    const fetchMyEntries = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/diary/my-entries?limit=5`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();

            if (data.success) {
                setEntries(data.data);
                // We calculate quick stats based on the fetched data (this would ideally come from a dashboard stats API)
                // For now, we just tally what we fetched.
                const newStats = {
                    total: data.total || 0,
                    pending: data.data.filter((e: DiaryEntry) => e.status === 'Pending').length,
                    approved: data.data.filter((e: DiaryEntry) => e.status === 'Approved').length,
                    rejected: data.data.filter((e: DiaryEntry) => e.status === 'Rejected').length,
                };
                setStats(newStats);
            }
        } catch (error) {
            console.error("Failed to fetch entries", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMyEntries();
    }, []);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved': return { bg: '#d1fae5', text: '#059669' }; // emerald
            case 'Rejected': return { bg: '#fee2e2', text: '#dc2626' }; // red
            default: return { bg: '#fef3c7', text: '#d97706' }; // amber
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
                <div>
                    <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                        Dashboard Overview
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                        Track your daily work entries and approval status
                    </p>
                </div>
                <button
                    className="btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    onClick={() => setIsModalOpen(true)}
                >
                    <Plus size={18} />
                    Add Daily Entry
                </button>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '40px' }}>
                {[
                    { label: 'Total Entries', value: stats.total, icon: <FileText size={24} />, color: 'var(--primary-color)', bg: '#e0e7ff' },
                    { label: 'Pending Approval', value: stats.pending, icon: <Clock size={24} />, color: '#f59e0b', bg: '#fef3c7' },
                    { label: 'Approved', value: stats.approved, icon: <CheckCircle size={24} />, color: '#10b981', bg: '#d1fae5' },
                    { label: 'Rejected', value: stats.rejected, icon: <XCircle size={24} />, color: '#ef4444', bg: '#fee2e2' },
                ].map((stat, i) => (
                    <div key={i} className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '12px',
                            backgroundColor: stat.bg,
                            color: stat.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {stat.icon}
                        </div>
                        <div>
                            <p style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)' }}>{stat.value}</p>
                            <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)' }}>{stat.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Entries */}
            <div className="card">
                <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Recent Entries</h2>
                    <button style={{ background: 'none', border: 'none', color: 'var(--primary-color)', fontWeight: 500, cursor: 'pointer' }}>
                        View All
                    </button>
                </div>

                <div style={{ padding: '24px' }}>
                    {isLoading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                            Loading entries...
                        </div>
                    ) : entries.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                            <FileText size={48} style={{ color: 'var(--border-color)', marginBottom: '16px', opacity: 0.5 }} />
                            <p style={{ margin: 0, fontWeight: 500 }}>No diary entries yet</p>
                            <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>Click "Add Daily Entry" to create your first record.</p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'left' }}>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Date</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Subject</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Work Type</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Hours</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Status</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Approved By</th>
                                </tr>
                            </thead>
                            <tbody>
                                {entries.map((entry) => (
                                    <tr key={entry._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                                        <td style={{ padding: '16px 0', color: 'var(--text-primary)' }}>
                                            {new Date(entry.date).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '16px 0', fontWeight: 500, color: 'var(--text-primary)' }}>{entry.subject}</td>
                                        <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>{entry.workType}</td>
                                        <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>{entry.hoursTaken}h</td>
                                        <td style={{ padding: '16px 0' }}>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '999px',
                                                fontSize: '12px',
                                                fontWeight: 500,
                                                backgroundColor: getStatusColor(entry.status).bg,
                                                color: getStatusColor(entry.status).text
                                            }}>
                                                {entry.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>
                                            {entry.approvedBy ? entry.approvedBy.name : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            <AddEntryModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchMyEntries}
            />
        </div>
    );
};

export default StaffDashboard;
