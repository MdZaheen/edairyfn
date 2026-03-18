import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Building, Briefcase, Activity, ArrowRight } from 'lucide-react';
import { API_BASE_URL } from '../config';

interface Department {
    _id: string;
    departmentName: string;
}

const Register: React.FC = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Staff',
        departmentId: ''
    });
    const [departments, setDepartments] = useState<Department[]>([]);
    const [isFetchingDepartments, setIsFetchingDepartments] = useState(true);
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Fetch departments on load
        fetch(`${API_BASE_URL}/api/departments`)
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data) {
                    setDepartments(data.data);
                    if (data.data.length > 0) {
                        setFormData(prev => ({ ...prev, departmentId: data.data[0]._id }));
                    }
                }
            })
            .catch(err => {
                console.error("Failed to fetch departments", err);
                setError("Could not load departments. Please contact admin.");
            })
            .finally(() => {
                setIsFetchingDepartments(false);
            });
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (formData.password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Registration failed. Please try again.');
            }

            // Successfully registered, data.token might be present depending on the backend response.
            // But we will navigate to login to force them to sign in, or auto-login.
            if (data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.data));

                // Redirect based on role
                const role = data.data.role;
                if (role === 'Admin') {
                    navigate('/dashboard/admin');
                } else if (role === 'HOD') {
                    navigate('/dashboard/hod');
                } else {
                    navigate('/dashboard/staff');
                }
            } else {
                // If it doesn't return a token, push them to login
                navigate('/login');
            }

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-wrapper">
            <div className="card login-card" style={{ maxWidth: '500px' }}>
                {/* Header Area */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '64px',
                        height: '64px',
                        borderRadius: '16px',
                        backgroundColor: 'var(--primary-color)',
                        color: 'white',
                        marginBottom: '16px',
                        boxShadow: 'var(--shadow-primary)'
                    }}>
                        <Activity size={32} />
                    </div>
                    <h1 style={{ marginBottom: '8px' }}>Create an Account</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                        Register to start using your diary
                    </p>
                </div>

                {error && (
                    <div style={{
                        backgroundColor: '#fee2e2',
                        color: '#ef4444',
                        padding: '12px 16px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '14px',
                        marginBottom: '24px',
                        border: '1px solid #fecaca',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        <span style={{ fontWeight: 500 }}>{error}</span>
                    </div>
                )}

                <form onSubmit={handleRegister}>
                    <div className="input-group">
                        <label className="input-label" htmlFor="name">Full Name</label>
                        <div style={{ position: 'relative' }}>
                            <div style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                <User size={18} />
                            </div>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                className="input-field"
                                placeholder="John Doe"
                                style={{ paddingLeft: '40px' }}
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label" htmlFor="email">Email Address</label>
                        <div style={{ position: 'relative' }}>
                            <div style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                <Mail size={18} />
                            </div>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                className="input-field"
                                placeholder="you@school.edu"
                                style={{ paddingLeft: '40px' }}
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label" htmlFor="password">Password</label>
                        <div style={{ position: 'relative' }}>
                            <div style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                <Lock size={18} />
                            </div>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                className="input-field"
                                placeholder="••••••••"
                                style={{ paddingLeft: '40px' }}
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength={6}
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label" htmlFor="confirmPassword">Confirm Password</label>
                        <div style={{ position: 'relative' }}>
                            <div style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                <Lock size={18} />
                            </div>
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                className="input-field"
                                placeholder="••••••••"
                                style={{ paddingLeft: '40px' }}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '32px' }}>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label" htmlFor="role">Role</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                    <Briefcase size={18} />
                                </div>
                                <select
                                    id="role"
                                    name="role"
                                    className="input-field"
                                    style={{ paddingLeft: '40px', appearance: 'none' }}
                                    value={formData.role}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Staff">Staff</option>
                                    <option value="HOD">HOD</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            </div>
                        </div>

                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label" htmlFor="departmentId">Department</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                    <Building size={18} />
                                </div>
                                <select
                                    id="departmentId"
                                    name="departmentId"
                                    className="input-field"
                                    style={{ paddingLeft: '40px', appearance: 'none' }}
                                    value={formData.departmentId}
                                    onChange={handleChange}
                                    required
                                    disabled={isFetchingDepartments || departments.length === 0}
                                >
                                    {isFetchingDepartments && <option value="">Loading...</option>}
                                    {!isFetchingDepartments && departments.length === 0 && <option value="">No departments available</option>}
                                    {departments.map(dept => (
                                        <option key={dept._id} value={dept._id}>
                                            {dept.departmentName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="btn-primary" disabled={isLoading || isFetchingDepartments || departments.length === 0}>
                        {isLoading ? 'Creating Account...' : 'Sign Up'}
                        {!isLoading && <ArrowRight size={18} />}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '32px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                    Already have an account?{' '}
                    <Link to="/login" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 500 }}>
                        Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
