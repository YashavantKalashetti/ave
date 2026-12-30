import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../../utils/adminAuth';
import { TIERS, inr, selectionTitle } from '../../../utils/villaQuoteEngine';
import { downloadQuoteExcel } from '../../../utils/villaQuoteExport';
import QuoteShell from './QuoteShell';

const ACTION_GOLD = '#c8a96e';
const actionBtn = { background: ACTION_GOLD, color: '#111', borderColor: ACTION_GOLD, fontWeight: 600 };

const QuoteDashboard = () => {
    const navigate = useNavigate();
    const [quotes, setQuotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState('');
    const [status, setStatus] = useState('');

    const load = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/villa-quotes/', { headers: adminAuthHeaders() });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Could not load quotations');
            setQuotes(data.quotes || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const filtered = useMemo(() => {
        const term = q.trim().toLowerCase();
        return quotes.filter((quote) => {
            if (status && quote.status !== status) return false;
            if (!term) return true;
            return [quote.quoteNumber, quote.clientName, quote.siteLocation]
                .join(' ')
                .toLowerCase()
                .includes(term);
        });
    }, [quotes, q, status]);

    const stats = useMemo(() => ({
        total: quotes.length,
        draft: quotes.filter((x) => x.status === 'draft').length,
        sent: quotes.filter((x) => x.status === 'sent').length,
        value: quotes.reduce((sum, x) => sum + (Number(x.grandTotal) || 0), 0),
    }), [quotes]);

    const remove = async (id) => {
        if (!window.confirm('Delete this quotation?')) return;
        try {
            const res = await fetch(`/api/villa-quotes/${id}`, { method: 'DELETE', headers: adminAuthHeaders() });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Delete failed');
            toast.success('Quotation deleted');
            load();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const share = async (quote) => {
        const url = `${window.location.origin}/admin/quotes/${quote._id}/print`;
        const text = `AVE Construction quotation ${quote.quoteNumber} for ${quote.clientName} — ${inr(quote.grandTotal)}\n${url}`;
        try {
            await navigator.clipboard.writeText(text);
            toast.success('Share text copied');
        } catch {
            window.location.href = `mailto:?subject=${encodeURIComponent('AVE Construction Quotation')}&body=${encodeURIComponent(text)}`;
        }
    };

    return (
        <QuoteShell
            title="Construction BOQ & Quotation"
            subtitle="Villa / residential 3-tier generator — Standard, Premium, Luxury, or hybrid mix"
            actions={<Link to="/admin/quotes/new" className="btn" style={actionBtn}>+ New Quotation</Link>}
        >
            <div style={{ background: '#fff', borderRadius: 14, padding: 16, marginBottom: 16, border: '1px solid #eadfb8' }}>
                <div style={{ fontWeight: 800, letterSpacing: '0.08em', fontSize: 12, marginBottom: 10 }}>START FROM A PACKAGE</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                    {TIERS.map((pkg) => (
                        <button
                            key={pkg.key}
                            type="button"
                            onClick={() => navigate(`/admin/quotes/new?package=${pkg.key}`)}
                            style={{
                                background: pkg.color,
                                color: pkg.key === 'premium' ? '#111' : '#fff',
                                border: 'none',
                                borderRadius: 12,
                                padding: '16px 12px',
                                fontWeight: 800,
                                cursor: 'pointer',
                            }}
                        >
                            <div style={{ letterSpacing: '0.08em' }}>{pkg.label}</div>
                            <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>{pkg.tagline}</div>
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, marginBottom: 16 }}>
                {[
                    { label: 'Quotations', value: stats.total },
                    { label: 'Draft', value: stats.draft },
                    { label: 'Sent', value: stats.sent },
                    { label: 'Total value', value: inr(stats.value) },
                ].map((card) => (
                    <div key={card.label} style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 10, padding: 14 }}>
                        <div style={{ fontSize: 11, letterSpacing: '0.08em', color: '#888', fontWeight: 700 }}>{card.label.toUpperCase()}</div>
                        <div style={{ fontWeight: 800, marginTop: 6, fontSize: '1.05rem' }}>{card.value}</div>
                    </div>
                ))}
            </div>

            <div style={{ background: '#fff', borderRadius: 12, padding: 16, marginBottom: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input className="form-control" style={{ maxWidth: 280 }} placeholder="Search client, quote no., site" value={q} onChange={(e) => setQ(e.target.value)} />
                <select className="form-select" style={{ maxWidth: 160 }} value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="">All status</option>
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                </select>
            </div>

            {loading && <p>Loading…</p>}
            {!loading && filtered.length === 0 && (
                <div style={{ background: '#fff', borderRadius: 12, padding: 28 }}>
                    No villa quotations yet. Start from Standard, Premium, or Luxury above.
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filtered.map((quote) => (
                    <div key={quote._id} style={{ background: '#fff', borderRadius: 12, padding: 16, border: '1px solid #eee', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontWeight: 800 }}>{quote.quoteNumber}</div>
                            <div>{quote.clientName} · {quote.siteLocation || 'No location'}</div>
                            <div style={{ color: '#777', fontSize: '0.85rem' }}>
                                {selectionTitle(quote.basePackage)} · {Number(quote.builtUpArea || 0).toLocaleString('en-IN')} sq. ft. · {quote.status}
                            </div>
                        </div>
                        <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{inr(quote.grandTotal)}</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <Link className="btn btn-sm" style={actionBtn} to={`/admin/quotes/${quote._id}`}>Edit</Link>
                            <Link className="btn btn-sm" style={actionBtn} to={`/admin/boq/new?fromQuote=${quote._id}`}>Create BOQ</Link>
                            <Link className="btn btn-sm" style={actionBtn} to={`/admin/quotes/${quote._id}/print`}>Preview</Link>
                            <Link className="btn btn-sm" style={actionBtn} to={`/admin/quotes/${quote._id}/print`}>PDF / Excel / Image</Link>
                            <button type="button" className="btn btn-sm" style={actionBtn} onClick={async () => {
                                try {
                                    await downloadQuoteExcel(quote);
                                    toast.success('Excel downloaded');
                                } catch (err) {
                                    toast.error(err.message || 'Excel export failed');
                                }
                            }}>Excel</button>
                            <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => share(quote)}>Share</button>
                            <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => remove(quote._id)}>Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </QuoteShell>
    );
};

export default QuoteDashboard;
