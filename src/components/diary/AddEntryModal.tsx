import React, { useState } from 'react';
import { X, Calendar, BookOpen, Clock, FileText } from 'lucide-react';
import { API_BASE_URL } from '../../config';

interface AddEntryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    entryToEdit?: {
        _id: string;
        date: string;
        subject: string;
        semester: string | number;
        section: string;
        hoursTaken: string | number;
        workType: string;
        description: string;
    } | null;
}

const AddEntryModal: React.FC<AddEntryModalProps> = ({ isOpen, onClose, onSuccess, entryToEdit }) => {
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        subject: '',
        semester: '',
        section: '',
        hoursTaken: '',
        workType: 'Teaching',
        description: ''
    });

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // If an entry is passed for editing, pre-fill form data
    React.useEffect(() => {
        if (entryToEdit && isOpen) {
            setFormData({
                date: entryToEdit.date.split('T')[0],
                subject: entryToEdit.subject,
                semester: entryToEdit.semester.toString(),
                section: entryToEdit.section,
                hoursTaken: entryToEdit.hoursTaken.toString(),
                workType: entryToEdit.workType,
                description: entryToEdit.description || ''
            });
        } else if (!entryToEdit && isOpen) {
            // Reset for new entry
            setFormData({
                date: new Date().toISOString().split('T')[0],
                subject: '',
                semester: '',
                section: '',
                hoursTaken: '',
                workType: 'Teaching',
                description: ''
            });
        }
    }, [entryToEdit, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const token = localStorage.getItem('token');
            const payload = {
                ...formData,
                hoursTaken: Number(formData.hoursTaken)
            };

            const url = entryToEdit 
                ? `${API_BASE_URL}/api/diary/${entryToEdit._id}`
                : `${API_BASE_URL}/api/diary`;
                
            const method = entryToEdit ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Failed to submit entry');
            }

            // Success, close modal and trigger refresh
            setFormData({
                date: new Date().toISOString().split('T')[0],
                subject: '',
                semester: '',
                section: '',
                hoursTaken: '',
                workType: 'Lecture',
                description: ''
            });
            onSuccess();
            onClose();

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(2px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            padding: '24px'
        }}>
            <div className="card" style={{
                width: '100%',
                maxWidth: '600px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative'
            }}>
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '24px',
                        right: '24px',
                        background: 'var(--bg-main)',
                        border: 'none',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: 'var(--text-secondary)'
                    }}
                >
                    <X size={18} />
                </button>

                <h2 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: 600 }}>
                    {entryToEdit ? 'Edit Daily Entry' : 'Add Daily Entry'}
                </h2>

                {error && (
                    <div style={{ padding: '12px', backgroundColor: '#fee2e2', color: '#dc2626', borderRadius: 'var(--radius-sm)', marginBottom: '24px', fontSize: '14px' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '20px' }}>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label" htmlFor="date">Date</label>
                            <div style={{ position: 'relative' }}>
                                <Calendar size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input
                                    type="date"
                                    name="date"
                                    id="date"
                                    required
                                    className="input-field"
                                    style={{ paddingLeft: '40px' }}
                                    value={formData.date}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label" htmlFor="workType">Work Type</label>
                            <select
                                name="workType"
                                id="workType"
                                required
                                className="input-field"
                                value={formData.workType}
                                onChange={handleChange}
                            >
                                <option value="Teaching">Teaching</option>
                                <option value="Lab">Lab</option>
                                <option value="Exam">Exam</option>
                                <option value="Meeting">Meeting</option>
                                <option value="Admin">Admin</option>
                            </select>
                        </div>
                    </div>

                    <div className="input-group" style={{ marginBottom: 0 }}>
                        <label className="input-label" htmlFor="subject">Subject / Activity Name</label>
                        <div style={{ position: 'relative' }}>
                            <BookOpen size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="text"
                                name="subject"
                                id="subject"
                                required
                                placeholder="E.g., Data Structures and Algorithms"
                                className="input-field"
                                style={{ paddingLeft: '40px' }}
                                value={formData.subject}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label" htmlFor="semester">Semester</label>
                            <input
                                type="number"
                                name="semester"
                                id="semester"
                                required
                                min="1"
                                max="8"
                                placeholder="E.g., 5"
                                className="input-field"
                                value={formData.semester}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label" htmlFor="section">Section</label>
                            <input
                                type="text"
                                name="section"
                                id="section"
                                required
                                placeholder="E.g., A"
                                className="input-field"
                                value={formData.section}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label" htmlFor="hoursTaken">Hours</label>
                            <div style={{ position: 'relative' }}>
                                <Clock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input
                                    type="number"
                                    name="hoursTaken"
                                    id="hoursTaken"
                                    required
                                    min="0.5"
                                    step="0.5"
                                    placeholder="2"
                                    className="input-field"
                                    style={{ paddingLeft: '40px' }}
                                    value={formData.hoursTaken}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="input-group" style={{ marginBottom: 0 }}>
                        <label className="input-label" htmlFor="description">Description (Optional)</label>
                        <div style={{ position: 'relative' }}>
                            <FileText size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
                            <textarea
                                name="description"
                                id="description"
                                rows={3}
                                placeholder="Briefly describe the topics covered or work done..."
                                className="input-field"
                                style={{ paddingLeft: '40px', paddingTop: '12px', resize: 'vertical' }}
                                value={formData.description}
                                onChange={handleChange}
                            ></textarea>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: 'transparent',
                                border: '1px solid var(--border-color)',
                                borderRadius: 'var(--radius-sm)',
                                color: 'var(--text-secondary)',
                                fontWeight: 500,
                                cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={isLoading}
                        >
                            {isLoading ? (entryToEdit ? 'Updating...' : 'Submitting...') : (entryToEdit ? 'Update Entry' : 'Submit Entry')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddEntryModal;
