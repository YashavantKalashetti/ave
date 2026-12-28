import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../../utils/adminAuth';
import { GOLD, PACKAGES, UNITS, inr } from '../../../utils/quoteCalc';
import QuoteShell from './QuoteShell';

const EMPTY_ITEM = {
    category: '',
    subCategory: '',
    name: '',
    description: '',
    unit: 'Sq.ft',
    brands: '',
    materials: '',
    defaultWastagePercent: 0,
    wastageEnabled: false,
    defaultGstPercent: 18,
    packages: {
        standard: { specification: '', brand: '', material: '', materialRate: 0, labourRate: 0, otherRate: 0 },
        premium: { specification: '', brand: '', material: '', materialRate: 0, labourRate: 0, otherRate: 0 },
        luxury: { specification: '', brand: '', material: '', materialRate: 0, labourRate: 0, otherRate: 0 },
    },
};

const QuoteMasters = () => {
    const [items, setItems] = useState([]);
    const [settings, setSettings] = useState(null);
    const [category, setCategory] = useState('');
    const [search, setSearch] = useState('');
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(EMPTY_ITEM);
    const [tab, setTab] = useState('items');

    const load = async () => {
        try {
            const [itemsRes, settingsRes] = await Promise.all([
                fetch('/api/quotes/masters', { headers: adminAuthHeaders() }),
                fetch('/api/quotes/settings', { headers: adminAuthHeaders() }),
            ]);
            const itemsData = await itemsRes.json();
            const settingsData = await settingsRes.json();
            if (!itemsRes.ok) throw new Error(itemsData.error || 'Could not load masters');
            setItems(itemsData.items || []);
            setSettings(settingsData.settings);
        } catch (err) {
            toast.error(err.message);
        }
    };

    useEffect(() => { load(); }, []);

    const categories = useMemo(() => [...new Set(items.map((item) => item.category))], [items]);
    const filtered = items.filter((item) => {
        if (category && item.category !== category) return false;
        if (search && !`${item.name} ${item.category}`.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    const startEdit = (item) => {
        setEditing(item._id);
        setForm({
            ...EMPTY_ITEM,
            ...item,
            brands: (item.brands || []).join(', '),
            materials: (item.materials || []).join(', '),
            packages: {
                standard: { ...EMPTY_ITEM.packages.standard, ...(item.packages?.standard || {}) },
                premium: { ...EMPTY_ITEM.packages.premium, ...(item.packages?.premium || {}) },
                luxury: { ...EMPTY_ITEM.packages.luxury, ...(item.packages?.luxury || {}) },
            },
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const payload = () => ({
        ...form,
        brands: String(form.brands || '').split(',').map((s) => s.trim()).filter(Boolean),
        materials: String(form.materials || '').split(',').map((s) => s.trim()).filter(Boolean),
    });

    const saveItem = async (e) => {
        e.preventDefault();
        try {
            const url = editing ? `/api/quotes/masters/${editing}` : '/api/quotes/masters';
            const res = await fetch(url, {
                method: editing ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify(payload()),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Save failed');
            toast.success(editing ? 'Item updated' : 'Item added');
            setEditing(null);
            setForm(EMPTY_ITEM);
            load();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const remove = async (id) => {
        if (!window.confirm('Delete this master item? New quotations will no longer offer it.')) return;
        try {
            const res = await fetch(`/api/quotes/masters/${id}`, { method: 'DELETE', headers: adminAuthHeaders() });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Delete failed');
            toast.success('Deleted');
            load();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const saveSettings = async () => {
        try {
            const res = await fetch('/api/quotes/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify(settings),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Save failed');
            setSettings(data.settings);
            toast.success('Settings saved. They apply to new quotations.');
        } catch (err) {
            toast.error(err.message);
        }
    };

    const setPkg = (pkg, field, value) => {
        setForm((prev) => ({
            ...prev,
            packages: { ...prev.packages, [pkg]: { ...prev.packages[pkg], [field]: value } },
        }));
    };

    return (
        <QuoteShell title="Master Database" subtitle="Items, package rates, GST, payment stages and terms. Changes apply to new quotations.">
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                {['items', 'settings'].map((key) => (
                    <button key={key} type="button" className="btn btn-sm" style={{ background: tab === key ? GOLD : '#fff', fontWeight: 700 }} onClick={() => setTab(key)}>
                        {key === 'items' ? 'BOQ Items & Rates' : 'Company / GST / Terms'}
                    </button>
                ))}
            </div>

            {tab === 'items' && (
                <>
                    <form onSubmit={saveItem} style={{ background: '#fff', borderRadius: 12, padding: 18, marginBottom: 18 }}>
                        <h5>{editing ? 'Edit master item' : 'Add master item'}</h5>
                        <div className="row g-2">
                            <div className="col-md-3"><input className="form-control" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required /></div>
                            <div className="col-md-3"><input className="form-control" placeholder="Sub-category" value={form.subCategory} onChange={(e) => setForm({ ...form, subCategory: e.target.value })} /></div>
                            <div className="col-md-4"><input className="form-control" placeholder="Item name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
                            <div className="col-md-2">
                                <select className="form-select" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                                    {UNITS.map((u) => <option key={u}>{u}</option>)}
                                </select>
                            </div>
                            <div className="col-12"><input className="form-control" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                            <div className="col-md-6"><input className="form-control" placeholder="Brands (comma separated)" value={form.brands} onChange={(e) => setForm({ ...form, brands: e.target.value })} /></div>
                            <div className="col-md-6"><input className="form-control" placeholder="Materials (comma separated)" value={form.materials} onChange={(e) => setForm({ ...form, materials: e.target.value })} /></div>
                            <div className="col-md-3"><input type="number" className="form-control" placeholder="Default GST %" value={form.defaultGstPercent} onChange={(e) => setForm({ ...form, defaultGstPercent: e.target.value })} /></div>
                            <div className="col-md-3"><input type="number" className="form-control" placeholder="Default wastage %" value={form.defaultWastagePercent} onChange={(e) => setForm({ ...form, defaultWastagePercent: e.target.value })} /></div>
                            <div className="col-md-3 d-flex align-items-center">
                                <label><input type="checkbox" checked={form.wastageEnabled} onChange={(e) => setForm({ ...form, wastageEnabled: e.target.checked })} /> Enable wastage</label>
                            </div>
                        </div>
                        <div className="row g-2 mt-2">
                            {PACKAGES.map((pkg) => (
                                <div className="col-md-4" key={pkg.key} style={{ background: '#faf7ef', padding: 10, borderRadius: 8 }}>
                                    <strong>{pkg.label}</strong>
                                    <textarea className="form-control form-control-sm mt-2" rows={2} placeholder="Specification" value={form.packages[pkg.key].specification} onChange={(e) => setPkg(pkg.key, 'specification', e.target.value)} />
                                    <input className="form-control form-control-sm mt-1" placeholder="Brand" value={form.packages[pkg.key].brand} onChange={(e) => setPkg(pkg.key, 'brand', e.target.value)} />
                                    <input className="form-control form-control-sm mt-1" placeholder="Material" value={form.packages[pkg.key].material} onChange={(e) => setPkg(pkg.key, 'material', e.target.value)} />
                                    <div className="d-flex gap-1 mt-1">
                                        <input type="number" className="form-control form-control-sm" placeholder="Material rate" value={form.packages[pkg.key].materialRate} onChange={(e) => setPkg(pkg.key, 'materialRate', e.target.value)} />
                                        <input type="number" className="form-control form-control-sm" placeholder="Labour rate" value={form.packages[pkg.key].labourRate} onChange={(e) => setPkg(pkg.key, 'labourRate', e.target.value)} />
                                        <input type="number" className="form-control form-control-sm" placeholder="Other" value={form.packages[pkg.key].otherRate} onChange={(e) => setPkg(pkg.key, 'otherRate', e.target.value)} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-3 d-flex gap-2">
                            <button className="btn" style={{ background: GOLD, fontWeight: 800 }} type="submit">{editing ? 'Update item' : 'Add item'}</button>
                            {editing && <button type="button" className="btn btn-outline-dark" onClick={() => { setEditing(null); setForm(EMPTY_ITEM); }}>Cancel</button>}
                        </div>
                    </form>

                    <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                        <select className="form-select" style={{ maxWidth: 280 }} value={category} onChange={(e) => setCategory(e.target.value)}>
                            <option value="">All categories</option>
                            {categories.map((c) => <option key={c}>{c}</option>)}
                        </select>
                        <input className="form-control" style={{ maxWidth: 260 }} placeholder="Search item" value={search} onChange={(e) => setSearch(e.target.value)} />
                    </div>
                    <div style={{ overflowX: 'auto', background: '#fff', borderRadius: 12 }}>
                        <table className="table table-sm mb-0">
                            <thead><tr><th>Category</th><th>Item</th><th>Unit</th><th>Std mat/lab</th><th>Prem mat/lab</th><th>Lux mat/lab</th><th></th></tr></thead>
                            <tbody>
                                {filtered.map((item) => (
                                    <tr key={item._id}>
                                        <td>{item.category}</td>
                                        <td>{item.name}</td>
                                        <td>{item.unit}</td>
                                        {PACKAGES.map((pkg) => (
                                            <td key={pkg.key}>{inr(item.packages?.[pkg.key]?.materialRate)} / {inr(item.packages?.[pkg.key]?.labourRate)}</td>
                                        ))}
                                        <td>
                                            <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => startEdit(item)}>Edit</button>
                                            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(item._id)}>×</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {tab === 'settings' && settings && (
                <div style={{ background: '#fff', borderRadius: 12, padding: 18 }}>
                    <div className="row g-3">
                        <div className="col-md-4"><label>Quote prefix</label><input className="form-control" value={settings.quotePrefix || ''} onChange={(e) => setSettings({ ...settings, quotePrefix: e.target.value })} /></div>
                        <div className="col-md-4"><label>Default GST %</label><input type="number" className="form-control" value={settings.defaultGstPercent} onChange={(e) => setSettings({ ...settings, defaultGstPercent: e.target.value })} /></div>
                        <div className="col-md-4"><label>Default package</label>
                            <select className="form-select" value={settings.defaultPackage} onChange={(e) => setSettings({ ...settings, defaultPackage: e.target.value })}>
                                {PACKAGES.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                            </select>
                        </div>
                        <div className="col-md-6"><label>Prepared by</label><input className="form-control" value={settings.preparedBy || ''} onChange={(e) => setSettings({ ...settings, preparedBy: e.target.value })} /></div>
                        <div className="col-md-6"><label>Website</label><input className="form-control" value={settings.companyWebsite || ''} onChange={(e) => setSettings({ ...settings, companyWebsite: e.target.value })} /></div>
                        {['inclusions', 'exclusions', 'specifications', 'timeline', 'warranty', 'clientResponsibilities', 'additionalConditions', 'priceValidity'].map((key) => (
                            <div className="col-md-6" key={key}>
                                <label style={{ textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1')}</label>
                                <textarea className="form-control" rows={3} value={settings.terms?.[key] || ''} onChange={(e) => setSettings({ ...settings, terms: { ...settings.terms, [key]: e.target.value } })} />
                            </div>
                        ))}
                        <div className="col-12">
                            <label>Default payment stages (name, %)</label>
                            {(settings.paymentStages || []).map((row, i) => (
                                <div key={i} className="d-flex gap-2 mb-1">
                                    <input className="form-control" value={row.name} onChange={(e) => {
                                        const next = [...settings.paymentStages];
                                        next[i] = { ...row, name: e.target.value };
                                        setSettings({ ...settings, paymentStages: next });
                                    }} />
                                    <input type="number" className="form-control" style={{ maxWidth: 120 }} value={row.percent} onChange={(e) => {
                                        const next = [...settings.paymentStages];
                                        next[i] = { ...row, percent: e.target.value };
                                        setSettings({ ...settings, paymentStages: next });
                                    }} />
                                </div>
                            ))}
                        </div>
                    </div>
                    <button type="button" className="btn mt-3" style={{ background: GOLD, fontWeight: 800 }} onClick={saveSettings}>Save settings</button>
                </div>
            )}
        </QuoteShell>
    );
};

export default QuoteMasters;
