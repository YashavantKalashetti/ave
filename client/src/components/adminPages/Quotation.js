import { useEffect, useState } from "react";
import { Link } from 'react-router-dom';
import Loading from "../partials/Loader";
import { toast } from "react-toastify";

const STATUS_TABS = {
    all:       { label: 'All Requests', icon: '📋', color: '#c8a96e' },
    pending:   { label: 'Pending',      icon: '⏳', color: '#d97706' },
    completed: { label: 'Completed',    icon: '✅', color: '#16a34a' },
};

const CustomerQuotations = () => {
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('all');

    const token = () => JSON.parse(localStorage.getItem('user'))?.token;

    const fetchQuotations = async () => {
        try {
            setLoading(true);
            setError('');
            const res = await fetch('/api/data/quotation', {
                headers: { Authorization: `Bearer ${token()}` },
            });
            if (res.ok) {
                const { quotations } = await res.json();
                setQuotations(quotations);
            } else {
                const { error } = await res.json();
                setError(error);
            }
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchQuotations(); }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this quotation request?')) return;
        try {
            const res = await fetch(`/api/data/quotation/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token()}` },
            });
            if (res.ok) {
                toast.success('Quotation deleted');
                setQuotations(q => q.filter(x => x._id !== id));
            } else {
                const { error } = await res.json();
                toast.error(error || 'Delete failed');
            }
        } catch (e) {
            toast.error(e.message);
        }
    };

    const handleMarkComplete = async (id) => {
        try {
            const res = await fetch(`/api/data/quotation-status/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
                body: JSON.stringify({ status: 'completed' }),
            });
            if (res.ok) {
                toast.success('Marked as completed');
                setQuotations(q => q.map(x => x._id === id ? { ...x, status: 'completed' } : x));
            } else {
                const { error } = await res.json();
                toast.error(error || 'Update failed');
            }
        } catch (e) {
            toast.error(e.message);
        }
    };

    const filtered = filter === 'all' ? quotations : quotations.filter(q => q.status === filter);

    const getCount = (val) => val === 'all' ? quotations.length : quotations.filter(q => q.status === val).length;

    return (
        <div className="quotation--holder" style={{ background: '#f5f5f7', minHeight: '100vh' }}>
            {/* Page heading */}
            <div style={{ textAlign: 'center', padding: '36px 20px 8px' }}>
                <p style={{ color: '#c8a96e', fontWeight: 700, letterSpacing: '0.18em', fontSize: '0.78rem', margin: '0 0 6px' }}>ADMIN</p>
                <h1 style={{ fontWeight: 800, letterSpacing: '0.04em', fontSize: 'clamp(1.4rem,3vw,2rem)', color: '#1d1d1f', margin: 0 }}>QUOTATION REQUESTS</h1>
                <div style={{ width: 60, height: 3, background: '#c8a96e', margin: '10px auto 0', borderRadius: 2 }} />
            </div>

            {/* Filter pills */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14, padding: '24px 20px 16px', flexWrap: 'wrap' }}>
                {Object.entries(STATUS_TABS).map(([val, { label, icon, color }]) => {
                    const active = filter === val;
                    const count = getCount(val);
                    return (
                        <button key={val} onClick={() => setFilter(val)} style={{
                            display: 'flex', alignItems: 'center', gap: 8,
                            padding: '10px 24px',
                            borderRadius: 50,
                            border: `2px solid ${active ? color : '#ddd'}`,
                            background: active ? color : '#fff',
                            color: active ? '#fff' : '#555',
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            letterSpacing: '0.05em',
                            cursor: 'pointer',
                            boxShadow: active ? `0 4px 14px ${color}55` : '0 2px 6px rgba(0,0,0,0.08)',
                            transition: 'all 0.2s ease',
                        }}>
                            <span>{icon}</span>
                            {label}
                            <span style={{
                                background: active ? 'rgba(255,255,255,0.25)' : '#f0f0f0',
                                color: active ? '#fff' : '#777',
                                borderRadius: 20, padding: '1px 9px',
                                fontSize: '0.75rem', fontWeight: 800,
                            }}>
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {loading ? <Loading bgColor="black" color="black" /> : (
                <div className="container quotation">
                    <p style={{ marginBottom: 16, color: '#6e6e73', fontSize: '0.85rem', fontWeight: 600 }}>Showing {filtered.length} of {quotations.length} requests</p>
                    {filtered.length === 0 && <p>No {STATUS_TABS[filter].label.toLowerCase()} quotations.</p>}
                    {filtered.map((quotation) => (
                        <div key={quotation._id} style={{
                            display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12,
                            background: '#ffffff',
                            border: '1.5px solid #e8e8ed',
                            borderLeft: `4px solid ${quotation.status === 'completed' ? '#16a34a' : '#c8a96e'}`,
                            padding: '18px 20px', borderRadius: 10, margin: '12px 0',
                            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                            transition: 'box-shadow 0.2s ease',
                        }}>
                            {/* Clickable info */}
                            <Link to={`/admin/quotations/${quotation._id}`} style={{ flex: 1, textDecoration: 'none', color: '#1d1d1f', minWidth: 220 }}>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 48px' }}>
                                    <div>
                                        <p style={{ margin: '0 0 4px', fontSize: '0.82rem', color: '#6e6e73', fontWeight: 600, letterSpacing: '0.06em' }}>NAME</p>
                                        <p style={{ margin: '0 0 10px', fontWeight: 700, fontSize: '0.95rem', color: '#1d1d1f' }}>{quotation.name}</p>
                                        <p style={{ margin: '0 0 4px', fontSize: '0.82rem', color: '#6e6e73', fontWeight: 600, letterSpacing: '0.06em' }}>EMAIL</p>
                                        <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', color: '#1d1d1f' }}>{quotation.email}</p>
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 4px', fontSize: '0.82rem', color: '#6e6e73', fontWeight: 600, letterSpacing: '0.06em' }}>LOCATION</p>
                                        <p style={{ margin: '0 0 10px', fontWeight: 700, fontSize: '0.95rem', color: '#1d1d1f' }}>{quotation.location}</p>
                                        <p style={{ margin: '0 0 4px', fontSize: '0.82rem', color: '#6e6e73', fontWeight: 600, letterSpacing: '0.06em' }}>DIMENSIONS</p>
                                        <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', color: '#1d1d1f' }}>{quotation.dimensions}</p>
                                    </div>
                                </div>
                            </Link>

                            {/* Status + actions */}
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0, flexWrap: 'wrap' }}>
                                <span style={{
                                    background: quotation.status === 'completed' ? '#dcfce7' : '#fef3c7',
                                    color: quotation.status === 'completed' ? '#16a34a' : '#d97706',
                                    fontSize: '0.72rem', fontWeight: 700,
                                    padding: '4px 12px', borderRadius: 20, letterSpacing: '0.05em',
                                    border: `1px solid ${quotation.status === 'completed' ? '#bbf7d0' : '#fde68a'}`,
                                }}>
                                    {quotation.status === 'completed' ? '✓ Done' : '⏳ Pending'}
                                </span>
                                {quotation.status !== 'completed' && (
                                    <button onClick={() => handleMarkComplete(quotation._id)}
                                        style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 14px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                                        ✓ Complete
                                    </button>
                                )}
                                <button onClick={() => handleDelete(quotation._id)}
                                    style={{ background: '#fff', color: '#dc2626', border: '1.5px solid #dc2626', borderRadius: 6, padding: '6px 14px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                                    🗑 Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {error && <div className="container" style={{ color: 'red' }}>{error}</div>}
        </div>
    );
};

export default CustomerQuotations;
