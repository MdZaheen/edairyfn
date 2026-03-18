import React, { useState, useEffect } from 'react';
import { Users, Building2, BookOpen, Trash2, BookText, Filter } from 'lucide-react';
import { API_BASE_URL } from '../../config';

type TabType = 'users' | 'departments' | 'subjects' | 'entries';

interface GlobalEntry {
    _id: string;
    date: string;
    hoursTaken: number;
    subjectId: { subjectName: string, subjectCode: string };
    class: string;
    status: string;
    staffId: { name: string, email: string };
    departmentId: { departmentName: string };
}

interface User {
    _id: string;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
    departmentId?: { name: string };
    createdAt: string;
}

interface Department {
    _id: string;
    name: string;
    headOfDepartment?: { name: string, email: string };
    createdAt: string;
}

interface Subject {
    _id: string;
    name: string;
    code: string;
    departmentId: { _id: string, name: string };
    createdAt: string;
}

const AdminDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState<TabType>('users');
    
    // User State
    const [users, setUsers] = useState<User[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);

    // Department State
    const [departments, setDepartments] = useState<Department[]>([]);
    const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
    const [newDepartmentName, setNewDepartmentName] = useState('');
    const [isCreatingDepartment, setIsCreatingDepartment] = useState(false);

    // Subject State
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [isLoadingSubjects, setIsLoadingSubjects] = useState(false);
    const [newSubject, setNewSubject] = useState({ name: '', code: '', departmentId: '' });
    const [isCreatingSubject, setIsCreatingSubject] = useState(false);

    // Global Entries State
    const [entries, setEntries] = useState<GlobalEntry[]>([]);
    const [isLoadingEntries, setIsLoadingEntries] = useState(false);
    const [entriesPage, setEntriesPage] = useState(1);
    const [entriesTotalPages, setEntriesTotalPages] = useState(1);
    const [entryStatusFilter, setEntryStatusFilter] = useState('');

    useEffect(() => {
        if (activeTab === 'users') {
            fetchUsers();
            fetchDepartments(); // Need departments for standard context
        } else if (activeTab === 'departments') {
            fetchDepartments();
        } else if (activeTab === 'subjects') {
            fetchSubjects();
            fetchDepartments(); // Need for the creation dropdown
        } else if (activeTab === 'entries') {
            fetchEntries(entriesPage, entryStatusFilter);
        }
    }, [activeTab, entriesPage, entryStatusFilter]);

    const fetchUsers = async () => {
        setIsLoadingUsers(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setUsers(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch users:", error);
        } finally {
            setIsLoadingUsers(false);
        }
    };

    const fetchDepartments = async () => {
        setIsLoadingDepartments(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/admin/departments`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setDepartments(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch departments:", error);
        } finally {
            setIsLoadingDepartments(false);
        }
    };

    const handleCreateDepartment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newDepartmentName.trim()) return;

        setIsCreatingDepartment(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/admin/departments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: newDepartmentName.trim() })
            });
            if (response.ok) {
                setNewDepartmentName('');
                fetchDepartments(); // Refresh list
            }
        } catch (error) {
            console.error("Failed to create department:", error);
        } finally {
            setIsCreatingDepartment(false);
        }
    };

    const fetchSubjects = async () => {
        setIsLoadingSubjects(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/admin/subjects`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setSubjects(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch subjects:", error);
        } finally {
            setIsLoadingSubjects(false);
        }
    };

    const handleCreateSubject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newSubject.name.trim() || !newSubject.code.trim() || !newSubject.departmentId) return;

        setIsCreatingSubject(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/admin/subjects`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newSubject)
            });
            if (response.ok) {
                setNewSubject({ name: '', code: '', departmentId: '' });
                fetchSubjects(); // Refresh list
            }
        } catch (error) {
            console.error("Failed to create subject:", error);
        } finally {
            setIsCreatingSubject(false);
        }
    };

    const handleDeleteSubject = async (subjectId: string) => {
        if (!window.confirm("Are you sure you want to delete this subject?")) return;
        
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/admin/subjects/${subjectId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                fetchSubjects(); // Refresh
            }
        } catch (error) {
            console.error("Failed to delete subject:", error);
        }
    };

    const handleRoleChange = async (userId: string, newRole: string) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/role`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ role: newRole })
            });
            if (response.ok) {
                fetchUsers(); // Refresh
            }
        } catch (error) {
            console.error("Failed to update user role:", error);
        }
    };

    const fetchEntries = async (page: number, status: string) => {
        setIsLoadingEntries(true);
        try {
            const token = localStorage.getItem('token');
            let url = `${API_BASE_URL}/api/admin/diary?page=${page}&limit=10`;
            if (status) url += `&status=${status}`;

            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setEntries(data.data);
                setEntriesTotalPages(data.totalPages);
            }
        } catch (error) {
            console.error("Failed to fetch global entries:", error);
        } finally {
            setIsLoadingEntries(false);
        }
    };

    const handleToggleActive = async (userId: string, currentStatus: boolean) => {
        try {
            const action = currentStatus ? 'deactivate' : 'activate';
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/${action}`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                fetchUsers(); // Refresh
            }
        } catch (error) {
            console.error(`Failed to ${currentStatus ? 'deactivate' : 'activate'} user:`, error);
        }
    };

    const tabStyle = (isActive: boolean) => ({
        padding: '12px 24px',
        fontWeight: 500,
        fontSize: '14px',
        color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
        borderBottom: isActive ? '2px solid var(--primary-color)' : '2px solid transparent',
        backgroundColor: 'transparent',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        transition: 'var(--transition-fast)'
    });

    return (
        <div>
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                    Admin Panel
                </h1>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                    Manage users, departments, and subjects across the organization.
                </p>
            </div>

            <div className="card" style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', overflowX: 'auto' }}>
                    <button 
                        style={tabStyle(activeTab === 'users')} 
                        onClick={() => setActiveTab('users')}
                        className="tab-button"
                    >
                        <Users size={18} /> User Management
                    </button>
                    <button 
                        style={tabStyle(activeTab === 'departments')} 
                        onClick={() => setActiveTab('departments')}
                        className="tab-button"
                    >
                        <Building2 size={18} /> Departments
                    </button>
                    <button 
                        style={tabStyle(activeTab === 'subjects')} 
                        onClick={() => setActiveTab('subjects')}
                        className="tab-button"
                    >
                        <BookOpen size={18} /> Subjects
                    </button>
                    <button 
                        style={tabStyle(activeTab === 'entries')} 
                        onClick={() => setActiveTab('entries')}
                        className="tab-button"
                    >
                        <BookText size={18} /> Global Diary
                    </button>
                </div>

                <div style={{ padding: '24px' }}>
                    {activeTab === 'users' && (
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                <div>
                                    <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Manage Users</h2>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: '4px 0 0 0' }}>Assign roles and manage account access.</p>
                                </div>
                            </div>

                            {isLoadingUsers ? (
                                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading users...</div>
                            ) : (
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'left' }}>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Name / Email</th>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Department</th>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Role</th>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Status</th>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500, textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                                                <td style={{ padding: '16px 0', color: 'var(--text-primary)' }}>
                                                    <div style={{ fontWeight: 500 }}>{u.name}</div>
                                                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>{u.email}</div>
                                                </td>
                                                <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>
                                                    {u.departmentId?.name || <span style={{ color: 'var(--text-muted)' }}>N/A</span>}
                                                </td>
                                                <td style={{ padding: '16px 0' }}>
                                                    <div className="input-group" style={{ marginBottom: 0 }}>
                                                        <select 
                                                            className="input-field" 
                                                            style={{ padding: '6px 10px', fontSize: '13px', width: 'auto' }}
                                                            value={u.role}
                                                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                                                        >
                                                            <option value="Staff">Staff</option>
                                                            <option value="HOD">HOD</option>
                                                            <option value="Admin">Admin</option>
                                                        </select>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px 0' }}>
                                                    <span style={{ 
                                                        padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 500,
                                                        backgroundColor: u.isActive ? '#d1fae5' : '#fee2e2',
                                                        color: u.isActive ? '#059669' : '#dc2626'
                                                    }}>
                                                        {u.isActive ? 'Active' : 'Deactivated'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '16px 0', textAlign: 'right' }}>
                                                    <button 
                                                        onClick={() => handleToggleActive(u._id, u.isActive)}
                                                        style={{
                                                            padding: '6px 12px',
                                                            backgroundColor: 'var(--bg-main)',
                                                            color: u.isActive ? '#dc2626' : '#059669',
                                                            border: '1px solid var(--border-color)',
                                                            borderRadius: 'var(--radius-sm)',
                                                            fontWeight: 500,
                                                            fontSize: '12px',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        {u.isActive ? 'Deactivate' : 'Activate'}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}
                    
                    {activeTab === 'departments' && (
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                <div>
                                    <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Manage Departments</h2>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: '4px 0 0 0' }}>Add new structural units to the organization.</p>
                                </div>
                            </div>
                            
                            {/* Create Department Form */}
                            <div style={{ padding: '20px', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-md)', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 16px 0' }}>Create New Department</h3>
                                <form onSubmit={handleCreateDepartment} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
                                    <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
                                        <label className="input-label" htmlFor="deptName">Department Name</label>
                                        <input
                                            type="text"
                                            id="deptName"
                                            required
                                            className="input-field"
                                            placeholder="e.g., Computer Science"
                                            value={newDepartmentName}
                                            onChange={(e) => setNewDepartmentName(e.target.value)}
                                        />
                                    </div>
                                    <button 
                                        type="submit" 
                                        className="btn-primary"
                                        disabled={isCreatingDepartment || !newDepartmentName.trim()}
                                        style={{ height: '42px', padding: '0 24px' }}
                                    >
                                        {isCreatingDepartment ? 'Creating...' : 'Create Department'}
                                    </button>
                                </form>
                            </div>

                            {isLoadingDepartments ? (
                                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading departments...</div>
                            ) : (
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'left' }}>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Department Name</th>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Current HOD</th>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Created At</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {departments.length === 0 ? (
                                            <tr>
                                                <td colSpan={3} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>No departments found.</td>
                                            </tr>
                                        ) : (
                                            departments.map(d => (
                                                <tr key={d._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                                                    <td style={{ padding: '16px 0', fontWeight: 500, color: 'var(--text-primary)' }}>
                                                        {d.name}
                                                    </td>
                                                    <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>
                                                        {d.headOfDepartment ? (
                                                            <div>
                                                                <div style={{ color: 'var(--text-primary)' }}>{d.headOfDepartment.name}</div>
                                                                <div style={{ fontSize: '12px' }}>{d.headOfDepartment.email}</div>
                                                            </div>
                                                        ) : (
                                                            <span style={{ color: '#d97706', fontSize: '12px', fontWeight: 500, padding: '4px 8px', backgroundColor: '#fef3c7', borderRadius: '4px' }}>
                                                                None Assigned
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>
                                                        {new Date(d.createdAt).toLocaleDateString()}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}

                    {activeTab === 'subjects' && (
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                <div>
                                    <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Manage Subjects</h2>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: '4px 0 0 0' }}>Add new course subjects and assign them to departments.</p>
                                </div>
                            </div>
                            
                            {/* Create Subject Form */}
                            <div style={{ padding: '20px', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-md)', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 16px 0' }}>Create New Subject</h3>
                                <form onSubmit={handleCreateSubject} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) auto', gap: '12px', alignItems: 'flex-end' }}>
                                    <div className="input-group" style={{ marginBottom: 0 }}>
                                        <label className="input-label" htmlFor="subName">Subject Name</label>
                                        <input
                                            type="text"
                                            id="subName"
                                            required
                                            className="input-field"
                                            placeholder="e.g., Data Structures"
                                            value={newSubject.name}
                                            onChange={(e) => setNewSubject({...newSubject, name: e.target.value})}
                                        />
                                    </div>
                                    <div className="input-group" style={{ marginBottom: 0 }}>
                                        <label className="input-label" htmlFor="subCode">Subject Code</label>
                                        <input
                                            type="text"
                                            id="subCode"
                                            required
                                            className="input-field"
                                            placeholder="e.g., CS301"
                                            value={newSubject.code}
                                            onChange={(e) => setNewSubject({...newSubject, code: e.target.value})}
                                        />
                                    </div>
                                    <div className="input-group" style={{ marginBottom: 0 }}>
                                        <label className="input-label" htmlFor="subDept">Department</label>
                                        <select
                                            id="subDept"
                                            required
                                            className="input-field"
                                            value={newSubject.departmentId}
                                            onChange={(e) => setNewSubject({...newSubject, departmentId: e.target.value})}
                                        >
                                            <option value="">Select Dept</option>
                                            {departments.map(d => (
                                                <option key={d._id} value={d._id}>{d.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button 
                                        type="submit" 
                                        className="btn-primary"
                                        disabled={isCreatingSubject || !newSubject.name.trim() || !newSubject.code.trim() || !newSubject.departmentId}
                                        style={{ height: '42px', padding: '0 24px' }}
                                    >
                                        {isCreatingSubject ? 'Creating...' : 'Create'}
                                    </button>
                                </form>
                            </div>

                            {isLoadingSubjects ? (
                                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading subjects...</div>
                            ) : (
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'left' }}>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Subject Code</th>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Subject Name</th>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Department</th>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500, textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {subjects.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>No subjects found.</td>
                                            </tr>
                                        ) : (
                                            subjects.map(s => (
                                                <tr key={s._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                                                    <td style={{ padding: '16px 0', fontWeight: 500, color: 'var(--primary-color)' }}>
                                                        {s.code}
                                                    </td>
                                                    <td style={{ padding: '16px 0', color: 'var(--text-primary)' }}>
                                                        {s.name}
                                                    </td>
                                                    <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>
                                                        {s.departmentId?.name || 'Unknown'}
                                                    </td>
                                                    <td style={{ padding: '16px 0', textAlign: 'right' }}>
                                                        <button 
                                                            onClick={() => handleDeleteSubject(s._id)}
                                                            title="Delete Subject"
                                                            style={{
                                                                padding: '6px 8px',
                                                                backgroundColor: '#fee2e2',
                                                                color: '#dc2626',
                                                                border: 'none',
                                                                borderRadius: 'var(--radius-sm)',
                                                                cursor: 'pointer',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center'
                                                            }}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}

                    {activeTab === 'entries' && (
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                <div>
                                    <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Global Diary Viewer</h2>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: '4px 0 0 0' }}>Review and audit all diary entries submitted across the system.</p>
                                </div>
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                    <div className="input-group" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Filter size={16} color="var(--text-secondary)" />
                                        <select
                                            className="input-field"
                                            value={entryStatusFilter}
                                            onChange={(e) => {
                                                setEntryStatusFilter(e.target.value);
                                                setEntriesPage(1); // Reset to page 1 on filter
                                            }}
                                            style={{ padding: '8px 12px', width: '150px' }}
                                        >
                                            <option value="">All Statuses</option>
                                            <option value="Approved">Approved</option>
                                            <option value="Pending">Pending</option>
                                            <option value="Rejected">Rejected</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            
                            {isLoadingEntries ? (
                                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading entries...</div>
                            ) : (
                                <>
                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'left' }}>
                                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Date</th>
                                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Staff Name</th>
                                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Department</th>
                                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Subject & Class</th>
                                                    <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Hours</th>
                                                    <th style={{ paddingBottom: '12px', fontWeight: 500, textAlign: 'right' }}>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {entries.length === 0 ? (
                                                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No entries found.</td></tr>
                                                ) : (
                                                    entries.map(entry => (
                                                        <tr key={entry._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                                                            <td style={{ padding: '16px 0', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                                                                {new Date(entry.date).toLocaleDateString()}
                                                            </td>
                                                            <td style={{ padding: '16px 0', color: 'var(--text-primary)' }}>
                                                                <div style={{ fontWeight: 500 }}>{entry.staffId?.name || 'Unknown'}</div>
                                                                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{entry.staffId?.email}</div>
                                                            </td>
                                                            <td style={{ padding: '16px 0', color: 'var(--text-secondary)' }}>
                                                                {entry.departmentId?.departmentName || 'N/A'}
                                                            </td>
                                                            <td style={{ padding: '16px 0' }}>
                                                                <div style={{ color: 'var(--primary-color)', fontWeight: 500 }}>
                                                                    {entry.subjectId ? `${entry.subjectId.subjectName} (${entry.subjectId.subjectCode})` : 'N/A'}
                                                                </div>
                                                                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Class: {entry.class}</div>
                                                            </td>
                                                            <td style={{ padding: '16px 0', color: 'var(--text-primary)', fontWeight: 500 }}>
                                                                {entry.hoursTaken}h
                                                            </td>
                                                            <td style={{ padding: '16px 0', textAlign: 'right' }}>
                                                                <span style={{ 
                                                                    padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 500,
                                                                    backgroundColor: entry.status === 'Approved' ? '#d1fae5' : entry.status === 'Rejected' ? '#fee2e2' : '#fef3c7',
                                                                    color: entry.status === 'Approved' ? '#059669' : entry.status === 'Rejected' ? '#dc2626' : '#d97706'
                                                                }}>
                                                                    {entry.status}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                    
                                    {entriesTotalPages > 1 && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                                            <button 
                                                className="btn-secondary"
                                                disabled={entriesPage === 1}
                                                onClick={() => setEntriesPage(p => Math.max(1, p - 1))}
                                                style={{ padding: '8px 16px' }}
                                            >
                                                Previous
                                            </button>
                                            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                                Page {entriesPage} of {entriesTotalPages}
                                            </span>
                                            <button 
                                                className="btn-secondary"
                                                disabled={entriesPage === entriesTotalPages}
                                                onClick={() => setEntriesPage(p => Math.min(entriesTotalPages, p + 1))}
                                                style={{ padding: '8px 16px' }}
                                            >
                                                Next
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
