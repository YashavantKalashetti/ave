import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../../utils/adminAuth';
import { DEFAULT_CATALOG, GOLD, INTERIOR_CATEGORIES, INTERIOR_PACKAGES, INTERIOR_UNITS, TERM_FIELDS } from '../../../utils/interiorQuoteCalc';
import InteriorShell from './InteriorShell';

const ACTION_GOLD = '#c8a96e';
const actionBtn = { background: ACTION_GOLD, color: '#111', borderColor: ACTION_GOLD, fontWeight: 600 };

const emptyItem = () => ({
    category: 'Living Room',
    name: '',
    unit: 'Sq.ft',
    description: '',
    materials: [...DEFAULT_CATALOG.materials],
    brands: [...DEFAULT_CATALOG.brands],
    finishes: [...DEFAULT_CATALOG.finishes],
    hardware: [...DEFAULT_CATALOG.hardware],
    packages: {
        standard: { specification: '', material: '', brand: '', finish: '', hardware: '', materialRate: 0, labourRate: 0 },
        premium: { specification: '', material: '', brand: '', finish: '', hardware: '', materialRate: 0, labourRate: 0 },
        luxury: { specification: '', material: '', brand: '', finish: '', hardware: '', materialRate: 0, labourRate: 0 },
    },
    active: true,
});

const InteriorMasters = () => {
    const [tab, setTab] = useState('catalog');
    const [items, setItems] = useState([]);
    const [settings, setSettings] = useState(null);
    const [category, setCategory] = useState('');
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = async () => {
        try {
            const [itemRes, setRes] = await Promise.all([
                fetch('/api/interior-quotes/masters', { headers: adminAuthHeaders() }),
                fetch('/api/interior-quotes/settings', { headers: adminAuthHeaders() }),
            ]);
            const itemData = await itemRes.json();
            const setData = await setRes.json();
            if (!itemRes.ok) throw new Error(itemData.error || 'Could not load catalog');
            setItems(itemData.items || []);
            setSettings(setData.settings);
        } catch (err) {
            toast.error(err.message);
        }
    };

    useEffect(() => { load(); }, []);

    const filtered = useMemo(
        () => items.filter((item) => !category || item.category === category),
        [items, category]
    );

    const saveItem = async () => {
        if (!editing?.name?.trim()) return toast.warn('Item name is required');
        const payload = {
            ...editing,
            materials: (editing.materials || []).map((row) => String(row).trim()).filter(Boolean),
            brands: (editing.brands || []).map((row) => String(row).trim()).filter(Boolean),
            finishes: (editing.finishes || []).map((row) => String(row).trim()).filter(Boolean),
            hardware: (editing.hardware || []).map((row) => String(row).trim()).filter(Boolean),
        };
        setSaving(true);
        try {
            const isNew = !editing._id;
            const res = await fetch(isNew ? '/api/interior-quotes/masters' : `/api/interior-quotes/masters/${editing._id}`, {
                method: isNew ? 'POST' : 'PATCH',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Save failed');
            toast.success('Catalog item saved');
            setEditing(null);
            load();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const removeItem = async (id) => {
        if (!window.confirm('Delete this catalog item?')) return;
        try {
            const res = await fetch(`/api/interior-quotes/masters/${id}`, { method: 'DELETE', headers: adminAuthHeaders() });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Delete failed');
            toast.success('Item deleted');
            load();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const saveSettings = async () => {
        setSaving(true);
        try {
            const res = await fetch('/api/interior-quotes/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify(settings),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Save failed');
            toast.success('Admin settings saved — future quotations will use these values');
            setSettings(data.settings);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const setLib = (key, text) => {
        setSettings((prev) => ({
            ...prev,
            libraries: { ...prev.libraries, [key]: text.split('\n').map((row) => row.trim()).filter(Boolean) },
        }));
    };

    const setPkg = (pkgKey, field, value) => {
        setEditing((prev) => ({
            ...prev,
            packages: { ...prev.packages, [pkgKey]: { ...prev.packages[pkgKey], [field]: value } },
        }));
    };

    if (!settings) return <InteriorShell title="Interior Admin Panel"><p>Loading…</p></InteriorShell>;

    return (
        <InteriorShell title="Interior Admin Panel" subtitle="Catalog, rates, brands, packages and terms. Changes apply to new quotations.">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                {['catalog', 'libraries', 'terms', 'company'].map((key) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setTab(key)}
                        style={{
                            border: '1px solid #eadfb8', borderRadius: 99, padding: '7px 14px', fontWeight: 800, cursor: 'pointer',
                            background: tab === key ? GOLD : '#fff', textTransform: 'uppercase', fontSize: 12,
                        }}
                    >
                        {key}
                    </button>
                ))}
            </div>

            {tab === 'catalog' && (
                <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                        <select className="form-select" style={{ maxWidth: 260 }} value={category} onChange={(e) => setCategory(e.target.value)}>
                            <option value="">All categories</option>
                            {INTERIOR_CATEGORIES.map((cat) => <option key={cat}>{cat}</option>)}
                        </select>
                        <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => setEditing(emptyItem())}>+ Add item</button>
                    </div>
                    {editing && (
                        <div style={{ border: '1px solid #eadfb8', borderRadius: 12, padding: 14, marginBottom: 16, background: '#faf8f2' }}>
                            <div className="row g-2">
                                <div className="col-md-4"><label>Category</label>
                                    <select className="form-select" value={editing.category} onChange={(e) => setEditing((p) => ({ ...p, category: e.target.value }))}>
                                        {INTERIOR_CATEGORIES.map((cat) => <option key={cat}>{cat}</option>)}
                                    </select>
                                </div>
                                <div className="col-md-4"><label>Item name</label><input className="form-control" value={editing.name} onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))} /></div>
                                <div className="col-md-2"><label>Unit</label>
                                    <select className="form-select" value={editing.unit} onChange={(e) => setEditing((p) => ({ ...p, unit: e.target.value }))}>
                                        {INTERIOR_UNITS.map((unit) => <option key={unit}>{unit}</option>)}
                                    </select>
                                </div>
                                <div className="col-md-2" style={{ display: 'flex', alignItems: 'end' }}>
                                    <label style={{ margin: 0 }}><input type="checkbox" checked={editing.active !== false} onChange={(e) => setEditing((p) => ({ ...p, active: e.target.checked }))} /> Active</label>
                                </div>
                                <div className="col-md-3"><label>Material options (dropdown)</label>
                                    <textarea className="form-control" rows={4} value={(editing.materials || []).join('\n')} onChange={(e) => setEditing((p) => ({ ...p, materials: e.target.value.split('\n') }))} placeholder={'MR Grade Plywood\nBWR Grade Plywood\nBWP Grade Plywood'} />
                                </div>
                                <div className="col-md-3"><label>Brand options</label>
                                    <textarea className="form-control" rows={4} value={(editing.brands || []).join('\n')} onChange={(e) => setEditing((p) => ({ ...p, brands: e.target.value.split('\n') }))} />
                                </div>
                                <div className="col-md-3"><label>Finish options</label>
                                    <textarea className="form-control" rows={4} value={(editing.finishes || []).join('\n')} onChange={(e) => setEditing((p) => ({ ...p, finishes: e.target.value.split('\n') }))} />
                                </div>
                                <div className="col-md-3"><label>Hardware options</label>
                                    <textarea className="form-control" rows={4} value={(editing.hardware || []).join('\n')} onChange={(e) => setEditing((p) => ({ ...p, hardware: e.target.value.split('\n') }))} />
                                </div>
                            </div>
                            {INTERIOR_PACKAGES.map((pkg) => (
                                <div key={pkg.key} style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #eadfb8' }}>
                                    <div style={{ fontWeight: 800, color: pkg.color, marginBottom: 6 }}>{pkg.label}</div>
                                    <div className="row g-2">
                                        <div className="col-md-6"><label>Specification</label><input className="form-control" value={editing.packages?.[pkg.key]?.specification || ''} onChange={(e) => setPkg(pkg.key, 'specification', e.target.value)} /></div>
                                        <div className="col-md-3"><label>Material</label><input className="form-control" value={editing.packages?.[pkg.key]?.material || ''} onChange={(e) => setPkg(pkg.key, 'material', e.target.value)} /></div>
                                        <div className="col-md-3"><label>Brand</label><input className="form-control" value={editing.packages?.[pkg.key]?.brand || ''} onChange={(e) => setPkg(pkg.key, 'brand', e.target.value)} /></div>
                                        <div className="col-md-3"><label>Finish</label><input className="form-control" value={editing.packages?.[pkg.key]?.finish || ''} onChange={(e) => setPkg(pkg.key, 'finish', e.target.value)} /></div>
                                        <div className="col-md-3"><label>Hardware</label><input className="form-control" value={editing.packages?.[pkg.key]?.hardware || ''} onChange={(e) => setPkg(pkg.key, 'hardware', e.target.value)} /></div>
                                        <div className="col-md-3"><label>Material rate</label><input className="form-control" type="number" value={editing.packages?.[pkg.key]?.materialRate || 0} onChange={(e) => setPkg(pkg.key, 'materialRate', e.target.value)} /></div>
                                        <div className="col-md-3"><label>Labour rate</label><input className="form-control" type="number" value={editing.packages?.[pkg.key]?.labourRate || 0} onChange={(e) => setPkg(pkg.key, 'labourRate', e.target.value)} /></div>
                                    </div>
                                </div>
                            ))}
                            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                                <button type="button" className="btn btn-sm" style={actionBtn} disabled={saving} onClick={saveItem}>Save item</button>
                                <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => setEditing(null)}>Cancel</button>
                            </div>
                        </div>
                    )}
                    <div className="table-responsive">
                        <table className="table table-sm">
                            <thead><tr><th>Category</th><th>Item</th><th>Unit</th><th>Std mat/lab</th><th>Prem</th><th>Lux</th><th></th></tr></thead>
                            <tbody>
                                {filtered.map((item) => (
                                    <tr key={item._id}>
                                        <td>{item.category}</td>
                                        <td>{item.name}</td>
                                        <td>{item.unit}</td>
                                        <td>{item.packages?.standard?.materialRate}/{item.packages?.standard?.labourRate}</td>
                                        <td>{item.packages?.premium?.materialRate}/{item.packages?.premium?.labourRate}</td>
                                        <td>{item.packages?.luxury?.materialRate}/{item.packages?.luxury?.labourRate}</td>
                                        <td>
                                            <button type="button" className="btn btn-sm me-1" style={actionBtn} onClick={() => setEditing(JSON.parse(JSON.stringify(item)))}>Edit</button>
                                            <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => removeItem(item._id)}>Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {tab === 'libraries' && (
                <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16 }}>
                    <p style={{ fontSize: 13, color: '#666' }}>One option per line. These fill the quotation dropdowns when an item has no catalog list of its own.</p>
                    {[
                        ['materialTypes', 'Material types'],
                        ['brands', 'Brands'],
                        ['hardwareBrands', 'Hardware brands'],
                        ['finishes', 'Finishes'],
                        ['thicknesses', 'Thickness'],
                        ['colours', 'Colours'],
                    ].map(([key, label]) => (
                        <div key={key} className="mb-3">
                            <label>{label}</label>
                            <textarea className="form-control" rows={4} value={(settings.libraries?.[key] || []).join('\n')} onChange={(e) => setLib(key, e.target.value)} />
                        </div>
                    ))}
                    <button type="button" className="btn" style={actionBtn} disabled={saving} onClick={saveSettings}>Save libraries</button>
                </div>
            )}

            {tab === 'terms' && (
                <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16 }}>
                    {TERM_FIELDS.map((field) => (
                        <div key={field.key} className="mb-3">
                            <label>{field.label}</label>
                            <textarea className="form-control" rows={3} value={settings.terms?.[field.key] || ''} onChange={(e) => setSettings((prev) => ({ ...prev, terms: { ...prev.terms, [field.key]: e.target.value } }))} />
                        </div>
                    ))}
                    <div className="mb-3">
                        <label>Default GST %</label>
                        <input className="form-control" type="number" style={{ maxWidth: 160 }} value={settings.defaultGstPercent} onChange={(e) => setSettings((prev) => ({ ...prev, defaultGstPercent: e.target.value }))} />
                    </div>
                    <label>Payment stages (name | percent)</label>
                    {(settings.paymentStages || []).map((stage, index) => (
                        <div key={index} className="d-flex gap-2 mb-2">
                            <input className="form-control" value={stage.name} onChange={(e) => {
                                const paymentStages = [...settings.paymentStages];
                                paymentStages[index] = { ...paymentStages[index], name: e.target.value };
                                setSettings((prev) => ({ ...prev, paymentStages }));
                            }} />
                            <input className="form-control" type="number" style={{ maxWidth: 100 }} value={stage.percent} onChange={(e) => {
                                const paymentStages = [...settings.paymentStages];
                                paymentStages[index] = { ...paymentStages[index], percent: e.target.value };
                                setSettings((prev) => ({ ...prev, paymentStages }));
                            }} />
                        </div>
                    ))}
                    <button type="button" className="btn" style={actionBtn} disabled={saving} onClick={saveSettings}>Save terms</button>
                </div>
            )}

            {tab === 'company' && (
                <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16 }}>
                    {[
                        ['preparedBy', 'Prepared by'],
                        ['companyWebsite', 'Website'],
                        ['companyPhone', 'Phone'],
                        ['companyEmail', 'Email'],
                        ['companyAddress', 'Address'],
                        ['companyTagline', 'Tagline'],
                        ['quotePrefix', 'Quote prefix'],
                    ].map(([key, label]) => (
                        <div key={key} className="mb-3">
                            <label>{label}</label>
                            <input className="form-control" value={settings[key] || ''} onChange={(e) => setSettings((prev) => ({ ...prev, [key]: e.target.value }))} />
                        </div>
                    ))}
                    <button type="button" className="btn" style={actionBtn} disabled={saving} onClick={saveSettings}>Save company</button>
                </div>
            )}
        </InteriorShell>
    );
};

export default InteriorMasters;
