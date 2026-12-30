import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../../utils/adminAuth';
import { INTERIOR_PACKAGES, downloadInteriorExcel, inr } from '../../../utils/interiorQuoteCalc';
import InteriorShell from './InteriorShell';

const ACTION_GOLD = '#c8a96e';
const actionBtn = { background: ACTION_GOLD, color: '#111', borderColor: ACTION_GOLD, fontWeight: 600 };

const InteriorDashboard = () => {
    const navigate = useNavigate();
    const [quotes, setQuotes] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState('');
    const [status, setStatus] = useState('');
    const [exporting, setExporting] = useState('');

    const load = async () => {
        try {
            setLoading(true);
            const query = new URLSearchParams();
            if (q.trim()) query.set('q', q.trim());
            if (status) query.set('status', status);
            const [listRes, statRes] = await Promise.all([
                fetch(`/api/interior-quotes/?${query.toString()}`, { headers: adminAuthHeaders() }),
                fetch('/api/interior-quotes/stats', { headers: adminAuthHeaders() }),
            ]);
            const listData = await listRes.json();
            const statData = await statRes.json();
            if (!listRes.ok) throw new Error(listData.error || 'Could not load quotations');
            setQuotes(listData.quotes || []);
            setStats(statData.stats || {});
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const filtered = useMemo(() => quotes, [quotes]);

    const remove = async (id) => {
        if (!window.confirm('Delete this interior quotation?')) return;
        try {
            const res = await fetch(`/api/interior-quotes/${id}`, { method: 'DELETE', headers: adminAuthHeaders() });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Delete failed');
            toast.success('Quotation deleted');
            load();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const duplicate = async (id) => {
        try {
            const res = await fetch(`/api/interior-quotes/${id}/duplicate`, { method: 'POST', headers: adminAuthHeaders() });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Duplicate failed');
            toast.success('Quotation duplicated');
            navigate(`/admin/interiors/${data.quote._id}`);
        } catch (err) {
            toast.error(err.message);
        }
    };

    const fetchQuote = async (id) => {
        const res = await fetch(`/api/interior-quotes/${id}`, { headers: adminAuthHeaders() });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Quotation not found');
        return data.quote;
    };

    const exportQuote = async (quote, kind) => {
        const key = `${quote._id}:${kind}`;
        try {
            setExporting(key);
            if (kind === 'excel') {
                await downloadInteriorExcel(await fetchQuote(quote._id));
                toast.success('Excel downloaded');
                return;
            }
            navigate(`/admin/interiors/${quote._id}/print?export=${kind}`);
        } catch (err) {
            toast.error(err.message || 'Export failed');
        } finally {
            setExporting('');
        }
    };

    const share = async (quote) => {
        const url = `${window.location.origin}/admin/interiors/${quote._id}/print`;
        const text = `AVE Interior quotation ${quote.quoteNumber} for ${quote.clientName} — ${inr(quote.grandTotal)}\n${url}`;
        try {
            await navigator.clipboard.writeText(text);
            toast.success('Share text copied');
        } catch {
            window.location.href = `mailto:?subject=${encodeURIComponent('AVE Interior Quotation')}&body=${encodeURIComponent(text)}`;
        }
    };

    return (
        <InteriorShell
            title="Interior BOQ & Quotation"
            subtitle="Select room → item → material → quantity. Totals update live."
            actions={<Link to="/admin/interiors/new" className="btn" style={actionBtn}>+ New Interior Quotation</Link>}
        >
            <div style={{ background: '#fff', borderRadius: 14, padding: 16, marginBottom: 16, border: '1px solid #eadfb8' }}>
                <div style={{ fontWeight: 800, letterSpacing: '0.08em', fontSize: 12, marginBottom: 10 }}>START FROM A PACKAGE</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                    {INTERIOR_PACKAGES.map((pkg) => (
                        <button
                            key={pkg.key}
                            type="button"
                            onClick={() => navigate(`/admin/interiors/new?package=${pkg.key}`)}
                            style={{
                                background: pkg.color, color: pkg.key === 'premium' ? '#111' : '#fff',
                                border: 'none', borderRadius: 12, padding: '16px 12px', fontWeight: 800, cursor: 'pointer',
                            }}
                        >
                            {pkg.label}
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 16 }}>
                {[
                    { label: 'Total Quotations', value: stats.total || 0 },
                    { label: 'Draft', value: stats.draft || 0 },
                    { label: 'Sent', value: stats.sent || 0 },
                    { label: 'Approved', value: stats.approved || 0 },
                    { label: 'Rejected', value: stats.rejected || 0 },
                    { label: 'Total Value', value: inr(stats.totalValue || 0) },
                ].map((card) => (
                    <div key={card.label} style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 10, padding: 14 }}>
                        <div style={{ fontSize: 11, letterSpacing: '0.08em', color: '#888', fontWeight: 700 }}>{card.label.toUpperCase()}</div>
                        <div style={{ fontWeight: 800, marginTop: 6 }}>{card.value}</div>
                    </div>
                ))}
            </div>

            <div style={{ background: '#fff', borderRadius: 12, padding: 16, marginBottom: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input className="form-control" style={{ maxWidth: 280 }} placeholder="Search client, project, quote no." value={q} onChange={(e) => setQ(e.target.value)} />
                <select className="form-select" style={{ maxWidth: 160 }} value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="">All status</option>
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>
                <button type="button" className="btn btn-sm" style={actionBtn} onClick={load}>Search</button>
            </div>

            {loading && <p>Loading…</p>}
            {!loading && filtered.length === 0 && (
                <div style={{ background: '#fff', borderRadius: 12, padding: 28 }}>No interior quotations yet. Create one from a package above.</div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filtered.map((quote) => (
                    <div key={quote._id} style={{ background: '#fff', borderRadius: 12, padding: 16, border: '1px solid #eee', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontWeight: 800 }}>{quote.quoteNumber}{quote.version > 1 ? ` · V${quote.version}` : ''}</div>
                            <div>{quote.clientName} · {quote.projectName || 'Untitled project'} · {quote.siteLocation || 'No location'}</div>
                            <div style={{ color: '#777', fontSize: '0.85rem' }}>
                                {(quote.package || '').toUpperCase()} · {quote.status} · {quote.items?.length || 0} items
                            </div>
                        </div>
                        <div style={{ fontWeight: 800 }}>{inr(quote.grandTotal)}</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <Link className="btn btn-sm" style={actionBtn} to={`/admin/interiors/${quote._id}`}>Edit</Link>
                            <Link className="btn btn-sm" style={actionBtn} to={`/admin/interiors/${quote._id}/print`}>Preview</Link>
                            <button type="button" className="btn btn-sm" style={actionBtn} disabled={Boolean(exporting)} onClick={() => exportQuote(quote, 'excel')}>
                                {exporting === `${quote._id}:excel` ? 'Saving Excel…' : 'Save Excel'}
                            </button>
                            <button type="button" className="btn btn-sm" style={actionBtn} disabled={Boolean(exporting)} onClick={() => exportQuote(quote, 'pdf')}>
                                {exporting === `${quote._id}:pdf` ? 'Saving PDF…' : 'Save PDF'}
                            </button>
                            <button type="button" className="btn btn-sm" style={actionBtn} disabled={Boolean(exporting)} onClick={() => exportQuote(quote, 'image')}>
                                {exporting === `${quote._id}:image` ? 'Saving image…' : 'Save Image'}
                            </button>
                            <button type="button" className="btn btn-sm" style={actionBtn} disabled={Boolean(exporting)} onClick={() => exportQuote(quote, 'print')}>Print</button>
                            <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => share(quote)}>Share</button>
                            <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => duplicate(quote._id)}>Duplicate</button>
                            <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => remove(quote._id)}>Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </InteriorShell>
    );
};

export default InteriorDashboard;
