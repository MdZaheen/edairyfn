import React, { useState, useEffect } from 'react';
import { Pencil, Clock, CheckCircle, XCircle, FileText } from 'lucide-react';
import AddEntryModal from '../../components/diary/AddEntryModal';
import { API_BASE_URL } from '../../config';

interface DiaryEntry {
    _id: string;
    date: string;
    subject: string;
    semester: string | number;
    section: string;
    workType: string;
    hoursTaken: number;
    status: 'Pending' | 'Approved' | 'Rejected';
    remarks?: string;
    description: string;
    approvedBy?: {
        name: string;
    };
}

const StaffEntries: React.FC = () => {
    const [entries, setEntries] = useState<DiaryEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [entryToEdit, setEntryToEdit] = useState<DiaryEntry | null>(null);

    const fetchMyEntries = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/diary/my-entries`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            
            if (data.success) {
                setEntries(data.data);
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

    const handleEditClick = (entry: DiaryEntry) => {
        setEntryToEdit(entry);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setEntryToEdit(null);
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Approved': return { bg: '#d1fae5', text: '#059669', icon: <CheckCircle size={14} /> };
            case 'Rejected': return { bg: '#fee2e2', text: '#dc2626', icon: <XCircle size={14} /> };
            default: return { bg: '#fef3c7', text: '#d97706', icon: <Clock size={14} /> };
        }
    };

    return (
        <div>
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                    My Diary Entries
                </h1>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                    View your complete work history and edit pending records
                </p>
            </div>

            <div className="card">
                <div style={{ padding: '24px' }}>
                    {isLoading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                            Loading all your entries...
                        </div>
                    ) : entries.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                            <FileText size={48} style={{ color: 'var(--border-color)', marginBottom: '16px', opacity: 0.5 }} />
                            <p style={{ margin: 0, fontWeight: 500 }}>No diary entries found</p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'left' }}>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Date</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Activity / Subject</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Type</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Hours</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Status</th>
                                    <th style={{ paddingBottom: '12px', fontWeight: 500, textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {entries.map((entry) => {
                                    const statusStyle = getStatusStyle(entry.status);
                                    return (
                                        <tr key={entry._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                                            <td style={{ padding: '16px 0', color: 'var(--text-primary)' }}>
                                                {new Date(entry.date).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '16px 0', color: 'var(--text-primary)' }}>
                                                <div style={{ fontWeight: 500 }}>{entry.subject}</div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                                    Sem: {entry.semester} | Sec: {entry.section}
                                                </div>
                                            </td>
                                            <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>{entry.workType}</td>
                                            <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>{entry.hoursTaken}h</td>
                                            <td style={{ padding: '16px 0' }}>
                                                <div style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '4px 10px',
                                                    borderRadius: '999px',
                                                    fontSize: '12px',
                                                    fontWeight: 500,
                                                    backgroundColor: statusStyle.bg,
                                                    color: statusStyle.text
                                                }}>
                                                    {statusStyle.icon}
                                                    {entry.status}
                                                </div>
                                                {entry.remarks && (
                                                    <div style={{ fontSize: '12px', color: '#dc2626', marginTop: '4px', maxWidth: '200px' }}>
                                                        <strong>Reason:</strong> {entry.remarks}
                                                    </div>
                                                )}
                                            </td>
                                            <td style={{ padding: '16px 0', textAlign: 'right' }}>
                                                {entry.status === 'Pending' ? (
                                                    <button 
                                                        onClick={() => handleEditClick(entry)}
                                                        className="btn-primary"
                                                        style={{
                                                            padding: '6px 12px',
                                                            fontSize: '12px',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '6px',
                                                            backgroundColor: 'var(--bg-main)',
                                                            color: 'var(--text-primary)',
                                                            border: '1px solid var(--border-color)'
                                                        }}
                                                    >
                                                        <Pencil size={14} /> Edit
                                                    </button>
                                                ) : (
                                                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                                        {entry.status === 'Approved' ? `by ${entry.approvedBy?.name || 'HOD'}` : 'Locked'}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            <AddEntryModal 
                isOpen={isModalOpen} 
                onClose={handleModalClose} 
                onSuccess={fetchMyEntries}
                entryToEdit={entryToEdit}
            />
        </div>
    );
};

export default StaffEntries;
