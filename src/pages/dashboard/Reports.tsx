import React, { useState, useEffect } from 'react';
import { BarChart3, Users, Target, AlertCircle } from 'lucide-react';
import { API_BASE_URL } from '../../config';

interface ReportData {
    monthly?: any;
    staffHours?: any[];
    statusCounts?: any;
}

const Reports: React.FC = () => {
    const [userRole, setUserRole] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [reportData, setReportData] = useState<ReportData>({});
    const [errorMsg, setErrorMsg] = useState('');

    const currYear = new Date().getFullYear();
    const currMonth = new Date().getMonth() + 1; // 1-12

    useEffect(() => {
        const fetchAllReports = async () => {
            setIsLoading(true);
            setErrorMsg('');
            try {
                const token = localStorage.getItem('token');
                if (!token) throw new Error("No authentication token found");

                const userStr = localStorage.getItem('user');
                const user = userStr ? JSON.parse(userStr) : null;
                const role = user ? user.role : '';
                setUserRole(role);

                const headers = { 'Authorization': `Bearer ${token}` };
                let data: ReportData = {};

                if (role === 'Staff') {
                    // Fetch Staff specifically
                    const monthlyRes = await fetch(`${API_BASE_URL}/api/reports/my-monthly?year=${currYear}&month=${currMonth}`, { headers });
                    if (monthlyRes.ok) {
                        const mData = await monthlyRes.json();
                        data.monthly = mData.data;
                    } else {
                        throw new Error("Failed to fetch monthly data.");
                    }
                } else if (role === 'HOD' || role === 'Admin') {
                    // Fetch Management specific
                    const [staffHoursRes, statusRes] = await Promise.all([
                        fetch(`${API_BASE_URL}/api/reports/staff-hours`, { headers }),
                        fetch(`${API_BASE_URL}/api/reports/status-counts`, { headers })
                    ]);

                    if (staffHoursRes.ok) data.staffHours = (await staffHoursRes.json()).data;
                    if (statusRes.ok) data.statusCounts = (await statusRes.json()).data;
                } else {
                     throw new Error("Invalid role for reports access.");
                }

                setReportData(data);
            } catch (error: any) {
                console.error("Failed to fetch reports:", error);
                setErrorMsg(error.message || "Failed to load reports.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchAllReports();
    }, [currYear, currMonth]);

    if (isLoading) {
        return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading analytics...</div>;
    }

    if (errorMsg) {
        return (
            <div style={{ padding: '24px', backgroundColor: '#fee2e2', color: '#dc2626', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <AlertCircle size={24} />
                <span style={{ fontWeight: 500 }}>{errorMsg}</span>
            </div>
        )
    }

    return (
        <div style={{ maxWidth: '1000px' }}>
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                    Reports & Analytics
                </h1>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                    {userRole === 'Staff' ? 'Your personal teaching hours and entry statistics.' : 'Department oversight and workload distribution metrics.'}
                </p>
            </div>

            {userRole === 'Staff' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {/* Staff Monthly Summary */}
                    <div className="card">
                        <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <BarChart3 size={20} color="var(--primary-color)" />
                            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Current Month Summary ({currMonth}/{currYear})</h2>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                                <div style={{ padding: '16px', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Total Approved Hours</div>
                                    <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)' }}>{reportData.monthly?.totalApprovedHours || 0}</div>
                                </div>
                                <div style={{ padding: '16px', backgroundColor: '#ecfdf5', borderRadius: 'var(--radius-md)', border: '1px solid #a7f3d0' }}>
                                    <div style={{ fontSize: '13px', color: '#047857', marginBottom: '8px' }}>Approved Entries</div>
                                    <div style={{ fontSize: '28px', fontWeight: 700, color: '#059669' }}>{reportData.monthly?.approvedCount || 0}</div>
                                </div>
                                <div style={{ padding: '16px', backgroundColor: '#fffbeb', borderRadius: 'var(--radius-md)', border: '1px solid #fde68a' }}>
                                    <div style={{ fontSize: '13px', color: '#b45309', marginBottom: '8px' }}>Pending Entries</div>
                                    <div style={{ fontSize: '28px', fontWeight: 700, color: '#d97706' }}>{reportData.monthly?.pendingCount || 0}</div>
                                </div>
                                <div style={{ padding: '16px', backgroundColor: '#fef2f2', borderRadius: 'var(--radius-md)', border: '1px solid #fecaca' }}>
                                    <div style={{ fontSize: '13px', color: '#b91c1c', marginBottom: '8px' }}>Rejected Entries</div>
                                    <div style={{ fontSize: '28px', fontWeight: 700, color: '#dc2626' }}>{reportData.monthly?.rejectedCount || 0}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {(userRole === 'HOD' || userRole === 'Admin') && (
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>
                    
                    {/* Left Col: Workload */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        {/* Workload Table */}
                        <div className="card">
                            <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <Users size={20} color="var(--primary-color)" />
                                <div>
                                    <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Staff Workload</h2>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>Aggregated approved hours across all staff.</p>
                                </div>
                            </div>
                            <div style={{ padding: '24px' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'left' }}>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500 }}>Staff Name</th>
                                            <th style={{ paddingBottom: '12px', fontWeight: 500, textAlign: 'right' }}>Total Hours</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reportData.staffHours?.length === 0 ? (
                                            <tr><td colSpan={2} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>No data available.</td></tr>
                                        ) : (
                                            reportData.staffHours?.map((w: any) => (
                                                <tr key={w.staffName} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                                                    <td style={{ padding: '16px 0', color: 'var(--text-primary)' }}>
                                                        <div style={{ fontWeight: 500 }}>{w.staffName}</div>
                                                        <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{w.staffEmail}</div>
                                                    </td>
                                                    <td style={{ padding: '16px 0', fontWeight: 600, color: 'var(--primary-color)', textAlign: 'right' }}>{w.totalHours}h</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Right Col: Approval Status Snapshot */}
                    <div>
                        <div className="card">
                            <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <Target size={20} color="var(--primary-color)" />
                                <div>
                                    <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Approval Status</h2>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>All time overview.</p>
                                </div>
                            </div>
                            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div style={{ padding: '16px', backgroundColor: '#ecfdf5', borderRadius: 'var(--radius-md)', border: '1px solid #a7f3d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '14px', color: '#047857', fontWeight: 500 }}>Approved</span>
                                    <span style={{ fontSize: '24px', fontWeight: 700, color: '#059669' }}>
                                        {reportData.statusCounts?.breakdown?.find((s:any) => s._id === 'Approved')?.count || 0}
                                    </span>
                                </div>
                                <div style={{ padding: '16px', backgroundColor: '#fffbeb', borderRadius: 'var(--radius-md)', border: '1px solid #fde68a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '14px', color: '#b45309', fontWeight: 500 }}>Pending Review</span>
                                    <span style={{ fontSize: '24px', fontWeight: 700, color: '#d97706' }}>
                                        {reportData.statusCounts?.breakdown?.find((s:any) => s._id === 'Pending')?.count || 0}
                                    </span>
                                </div>
                                <div style={{ padding: '16px', backgroundColor: '#fef2f2', borderRadius: 'var(--radius-md)', border: '1px solid #fecaca', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '14px', color: '#b91c1c', fontWeight: 500 }}>Rejected</span>
                                    <span style={{ fontSize: '24px', fontWeight: 700, color: '#dc2626' }}>
                                        {reportData.statusCounts?.breakdown?.find((s:any) => s._id === 'Rejected')?.count || 0}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default Reports;
