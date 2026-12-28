import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../utils/adminAuth';
import { downloadBoqCsv, downloadBoqWord, inr, packageLabel, printBoqDocument } from '../../utils/boqDocument';
import QuoteShell from './quotes/QuoteShell';

const GOLD = '#c8a96e';
const actionBtn = { background: GOLD, color: '#111', borderColor: GOLD, fontWeight: 600 };

const ManageBOQ = () => {
    const [boqs, setBoqs] = useState([]);
    const [template, setTemplate] = useState(null);
    const [loading, setLoading] = useState(false);

    const fetchBoqs = async () => {
        try {
            setLoading(true);
            const [listRes, templateRes] = await Promise.all([
                fetch('/api/boq/', { headers: adminAuthHeaders() }),
                fetch('/api/boq/template', { headers: adminAuthHeaders() }),
            ]);
            const listData = await listRes.json();
            const templateData = await templateRes.json();
            if (!listRes.ok) throw new Error(listData.error || 'Could not load BOQs');
            setBoqs(listData.boqs || []);
            setTemplate(templateRes.ok ? templateData.template : null);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchBoqs(); }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this BOQ / quotation?')) return;
        try {
            const res = await fetch(`/api/boq/${id}`, {
                method: 'DELETE',
                headers: adminAuthHeaders(),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Delete failed');
            toast.success('BOQ deleted');
            setBoqs((list) => list.filter((item) => item._id !== id));
        } catch (err) {
            toast.error(err.message);
        }
    };

    const saveAsTemplate = async (boq) => {
        if (!boq.items?.length) return toast.warn('This BOQ has no items to save as a template');
        if (template && !window.confirm('Replace the existing default BOQ template with this quotation?')) return;
        try {
            const res = await fetch('/api/boq/template', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify({
                    title: boq.title,
                    notes: boq.notes,
                    basePackage: boq.basePackage,
                    taxPercent: boq.taxPercent,
                    items: boq.items,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Could not save template');
            setTemplate(data.template);
            toast.success('Saved as default BOQ template');
        } catch (err) {
            toast.error(err.message);
        }
    };

    const clearTemplate = async () => {
        if (!window.confirm('Clear the default BOQ template? New quotations will start blank.')) return;
        try {
            const res = await fetch('/api/boq/template', {
                method: 'DELETE',
                headers: adminAuthHeaders(),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Could not clear template');
            setTemplate(null);
            toast.success('Default template cleared');
        } catch (err) {
            toast.error(err.message);
        }
    };

    return (
        <QuoteShell
            title="Package BOQ (Turnkey)"
            subtitle="Build a client BOQ from Standard, Premium or Luxury packages, mix items, then export."
            actions={<Link to="/admin/boq/new" className="btn" style={actionBtn}>+ Create BOQ</Link>}
        >

            {template?.items?.length > 0 && (
                <div style={{
                    background: '#f8f5f0', border: `1px solid ${GOLD}`, borderRadius: 10,
                    padding: '14px 18px', marginBottom: 18, display: 'flex',
                    justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center',
                }}>
                    <div>
                        <strong>Default template is set</strong>
                        <div style={{ color: '#666', fontSize: '0.88rem', marginTop: 4 }}>
                            {packageLabel(template.basePackage)} · {template.items.length} items · {inr(template.grandTotal)}
                            {' '}— new quotations start from this (client details stay empty).
                        </div>
                    </div>
                    <button type="button" className="btn btn-sm" style={actionBtn} onClick={clearTemplate}>
                        Clear template
                    </button>
                </div>
            )}

            {loading && <p>Loading…</p>}
            {!loading && boqs.length === 0 && (
                <div style={{ background: '#f8f5f0', borderRadius: 8, padding: 28 }}>
                    No quotations yet. Create one from the turnkey packages.
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {boqs.map((boq) => (
                    <div key={boq._id} style={{
                        background: '#fff', border: '1px solid #e8e0d5', borderRadius: 10,
                        padding: '16px 18px', display: 'flex', justifyContent: 'space-between',
                        gap: 16, flexWrap: 'wrap', alignItems: 'center',
                    }}>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{boq.clientName}</div>
                            <div style={{ color: '#666', fontSize: '0.88rem', marginTop: 4 }}>
                                {packageLabel(boq.basePackage)} · {boq.items?.length || 0} items · {boq.location || 'No location'}
                            </div>
                            <div style={{ fontSize: '0.82rem', color: '#888', marginTop: 4 }}>
                                Updated {new Date(boq.updatedAt).toLocaleString('en-IN')} · {(boq.status || 'draft').toUpperCase()}
                            </div>
                        </div>
                        <div style={{ fontWeight: 800, color: '#1a1a1a' }}>{inr(boq.grandTotal)}</div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <Link className="btn btn-sm" style={actionBtn} to={`/admin/boq/${boq._id}`}>Edit</Link>
                            <Link className="btn btn-sm" style={actionBtn} to={`/admin/boq/${boq._id}/print`}>Preview</Link>
                            <button className="btn btn-sm" style={actionBtn} type="button" onClick={() => printBoqDocument(boq)}>PDF / Print</button>
                            <button className="btn btn-sm" style={actionBtn} type="button" onClick={() => downloadBoqWord(boq)}>Word</button>
                            <button className="btn btn-sm" style={actionBtn} type="button" onClick={() => downloadBoqCsv(boq)}>CSV</button>
                            <button className="btn btn-sm" style={actionBtn} type="button" onClick={() => saveAsTemplate(boq)}>Set as default template</button>
                            <button className="btn btn-sm" style={actionBtn} type="button" onClick={() => handleDelete(boq._id)}>Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </QuoteShell>
    );
};

export default ManageBOQ;
