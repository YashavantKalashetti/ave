import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../utils/adminAuth';
import {
    CATEGORY_KEYS,
    CATEGORY_ROWS,
    PACKAGE_LIST,
    catalogOptionsFor,
    itemsFromPackage,
    lineAmount,
    makeLineFromCatalog,
    withLineIds,
} from '../../data/packageCatalog';
import {
    buildBoqHtml,
    downloadBoqCsv,
    inr,
    packageLabel,
    totalsFromItems,
} from '../../utils/boqDocument';
import { boqFromVillaQuote } from '../../utils/boqFromVillaQuote';
import PackageToggle from './quotes/PackageToggle';
import QuoteShell from './quotes/QuoteShell';

const GOLD = '#c8a96e';
const actionBtn = { background: GOLD, color: '#111', borderColor: GOLD, fontWeight: 600 };
const UNITS = ['Nos', 'Sft', 'Rft', 'LS', 'Cum', 'Job'];

const EMPTY = {
    title: 'BOQ / Quotation',
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    location: '',
    plotSize: '',
    notes: '',
    basePackage: 'standard',
    taxPercent: 0,
    status: 'draft',
    items: [],
};

const applyTemplate = (template, prev = EMPTY) => ({
    ...prev,
    title: template.title || prev.title,
    notes: template.notes || '',
    basePackage: template.basePackage || 'standard',
    taxPercent: template.taxPercent ?? 0,
    items: withLineIds(template.items || []),
});

const newCustomLine = (category) => ({
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category: category || 'Custom',
    rowIndex: -1,
    packageKey: 'custom',
    description: '',
    unit: 'LS',
    quantity: 1,
    area: 0,
    rate: 0,
    custom: true,
});

const insertIntoCategory = (items, line) => {
    const category = line.category || 'Other';
    let lastSame = -1;
    items.forEach((item, index) => {
        if ((item.category || 'Other') === category) lastSame = index;
    });
    if (lastSame >= 0) {
        return [...items.slice(0, lastSame + 1), line, ...items.slice(lastSame + 1)];
    }
    const targetOrder = CATEGORY_KEYS.indexOf(category);
    if (targetOrder < 0) return [...items, line];
    let insertAt = items.length;
    for (let i = 0; i < items.length; i += 1) {
        const otherOrder = CATEGORY_KEYS.indexOf(items[i].category);
        if (otherOrder > targetOrder) {
            insertAt = i;
            break;
        }
    }
    return [...items.slice(0, insertAt), line, ...items.slice(insertAt)];
};

const BoqBuilder = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [params] = useSearchParams();
    const fromQuoteId = params.get('fromQuote');
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);
    const [savingTemplate, setSavingTemplate] = useState(false);
    const [loading, setLoading] = useState(true);
    const [hasTemplate, setHasTemplate] = useState(false);
    const [fromTemplate, setFromTemplate] = useState(false);
    const [fromQuoteLabel, setFromQuoteLabel] = useState('');
    const [addCategory, setAddCategory] = useState(CATEGORY_KEYS[0]);
    const [addPackage, setAddPackage] = useState('premium');
    const [addRowIndex, setAddRowIndex] = useState(0);
    const [previewing, setPreviewing] = useState(false);

    const addOptions = catalogOptionsFor(addCategory, addPackage);

    useEffect(() => {
        const options = catalogOptionsFor(addCategory, addPackage);
        setAddRowIndex(options[0]?.rowIndex ?? 0);
    }, [addCategory, addPackage]);

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            try {
                const templateRes = await fetch('/api/boq/template', { headers: adminAuthHeaders() });
                const templateData = await templateRes.json();
                const template = templateRes.ok ? templateData.template : null;
                if (!cancelled) setHasTemplate(Boolean(template?.items?.length));

                if (id) {
                    const res = await fetch(`/api/boq/${id}`, { headers: adminAuthHeaders() });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Could not load BOQ');
                    if (cancelled) return;
                    setForm({
                        ...EMPTY,
                        ...data.boq,
                        items: withLineIds(data.boq.items || []),
                    });
                    return;
                }

                let villaQuote = location.state?.villaQuote;
                if (!villaQuote && fromQuoteId) {
                    const quoteRes = await fetch(`/api/villa-quotes/${fromQuoteId}`, { headers: adminAuthHeaders() });
                    const quoteData = await quoteRes.json();
                    if (!quoteRes.ok) throw new Error(quoteData.error || 'Could not load quotation');
                    villaQuote = quoteData.quote;
                }
                if (villaQuote && !cancelled) {
                    setForm({ ...EMPTY, ...boqFromVillaQuote(villaQuote) });
                    setFromQuoteLabel(villaQuote.quoteNumber || villaQuote.clientName || 'quotation');
                    setFromTemplate(false);
                    return;
                }

                if (template?.items?.length && !cancelled) {
                    setForm(applyTemplate(template));
                    setFromTemplate(true);
                }
            } catch (err) {
                toast.error(err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => { cancelled = true; };
    }, [id, fromQuoteId, location.state]);

    const totals = useMemo(
        () => totalsFromItems(form.items, form.taxPercent),
        [form.items, form.taxPercent]
    );

    const grouped = useMemo(() => {
        const map = [];
        form.items.forEach((item) => {
            const category = item.category || 'Other';
            const last = map[map.length - 1];
            if (!last || last.category !== category) {
                map.push({ category, lines: [{ item }] });
            } else {
                last.lines.push({ item });
            }
        });
        return map;
    }, [form.items]);

    const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

    const updateItem = (lineId, patch) => {
        setForm((prev) => ({
            ...prev,
            items: prev.items.map((item) => (item.id === lineId ? { ...item, ...patch } : item)),
        }));
    };

    const removeItem = (lineId) => {
        setForm((prev) => ({ ...prev, items: prev.items.filter((item) => item.id !== lineId) }));
    };

    const loadPackage = (packageKey) => {
        setFromTemplate(false);
        setForm((prev) => ({
            ...prev,
            basePackage: packageKey,
            items: itemsFromPackage(packageKey),
        }));
        toast.success(`${packageLabel(packageKey)} package loaded`);
    };

    const loadDefaultTemplate = async () => {
        try {
            const res = await fetch('/api/boq/template', { headers: adminAuthHeaders() });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Could not load template');
            if (!data.template?.items?.length) return toast.warn('No default template saved yet');
            if (form.items.length && !window.confirm('Replace current items with the default BOQ template?')) return;
            setForm((prev) => applyTemplate(data.template, prev));
            setFromTemplate(true);
            toast.success('Default template loaded');
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleSaveTemplate = async () => {
        if (!form.items.length) return toast.warn('Add at least one item before saving the template');
        if (hasTemplate && !window.confirm('Replace the existing default BOQ template with this one?')) return;
        setSavingTemplate(true);
        try {
            const res = await fetch('/api/boq/template', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify({
                    title: form.title,
                    notes: form.notes.trim(),
                    basePackage: form.basePackage,
                    taxPercent: Number(form.taxPercent) || 0,
                    items: form.items.map(({ id, ...item }) => ({ ...item, amount: lineAmount(item) })),
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Could not save template');
            setHasTemplate(true);
            toast.success('Saved as default BOQ template. New quotations will start from this.');
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSavingTemplate(false);
        }
    };

    const swapPackage = (item, packageKey) => {
        if (item.custom || item.rowIndex < 0) {
            updateItem(item.id, { packageKey });
            return;
        }
        const next = makeLineFromCatalog(item.category, item.rowIndex, packageKey);
        if (!next) {
            toast.warn(`This line is not in the ${packageLabel(packageKey)} package`);
            return;
        }
        updateItem(item.id, {
            packageKey,
            description: next.description,
            unit: item.unit || next.unit,
            rate: Number(item.rate) > 0 ? item.rate : next.rate,
        });
    };

    const addFromCatalog = () => {
        const line = makeLineFromCatalog(addCategory, Number(addRowIndex), addPackage);
        if (!line) return toast.warn('Select a valid package item');
        const exists = form.items.some(
            (item) => item.category === line.category && item.rowIndex === line.rowIndex && item.packageKey === line.packageKey
        );
        if (exists) return toast.warn('That item is already on this BOQ');
        setForm((prev) => ({ ...prev, items: insertIntoCategory(prev.items, line) }));
    };

    const addCustomInCategory = (category) => {
        setForm((prev) => ({ ...prev, items: insertIntoCategory(prev.items, newCustomLine(category)) }));
    };

    const payload = () => ({
        title: form.title,
        clientName: form.clientName.trim(),
        clientPhone: form.clientPhone.trim(),
        clientEmail: form.clientEmail.trim(),
        location: form.location.trim(),
        plotSize: form.plotSize.trim(),
        notes: form.notes.trim(),
        basePackage: form.basePackage,
        taxPercent: Number(form.taxPercent) || 0,
        status: form.status,
        items: form.items.map(({ id, ...item }) => ({ ...item, amount: lineAmount(item) })),
    });

    const handleSave = async (thenPrint) => {
        if (!form.clientName.trim()) return toast.warn('Client name is required');
        if (!form.items.length) return toast.warn('Add at least one item');
        setSaving(true);
        try {
            const url = id ? `/api/boq/${id}` : '/api/boq/';
            const res = await fetch(url, {
                method: id ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify(payload()),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Save failed');
            toast.success(thenPrint ? 'BOQ ready to export' : 'BOQ saved');
            const saved = data.boq;
            if (thenPrint && saved?._id) {
                navigate(`/admin/boq/${saved._id}/print`);
                return;
            }
            if (!id && saved?._id) navigate(`/admin/boq/${saved._id}`, { replace: true });
            else setForm((prev) => ({ ...prev, ...saved, items: withLineIds(saved.items || prev.items) }));
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const currentDoc = () => ({ ...payload(), _id: id, updatedAt: new Date().toISOString() });

    if (loading) {
        return <QuoteShell title="Create BOQ"><p>Loading BOQ…</p></QuoteShell>;
    }

    const inputStyle = { maxWidth: '100%' };

    return (
        <QuoteShell
            title={id ? 'Edit BOQ' : 'Create BOQ'}
            subtitle="Start from a turnkey package, mix items, then fill quantity, area and rate."
            actions={(
                <>
                    <button type="button" className="btn btn-sm btn-outline-light" disabled={saving} onClick={() => handleSave(false)}>
                        {saving ? 'Saving…' : 'Save'}
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-light" onClick={() => {
                        try {
                            downloadBoqCsv(currentDoc());
                            toast.success('Excel downloaded');
                        } catch (err) {
                            toast.error(err.message || 'Excel export failed');
                        }
                    }}>
                        Save Excel
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-light" onClick={() => setPreviewing((on) => !on)}>
                        {previewing ? 'Back to edit' : 'Preview'}
                    </button>
                    <button type="button" className="btn btn-sm" style={{ background: '#c8a96e', color: '#111', fontWeight: 600 }} disabled={saving} onClick={() => handleSave(true)}>
                        Save &amp; Export
                    </button>
                    {id && (
                        <Link to={`/admin/boq/${id}/print`} className="btn btn-sm btn-outline-light">Excel / PDF / Image</Link>
                    )}
                    <button type="button" className="btn btn-sm btn-outline-light" disabled={savingTemplate} onClick={handleSaveTemplate}>
                        {savingTemplate ? 'Saving…' : 'Save template'}
                    </button>
                    <Link to="/admin/boq" className="btn btn-sm btn-outline-light">All BOQs</Link>
                </>
            )}
        >
            <div className="villa-no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                <button
                    type="button"
                    className={previewing ? 'quote-tab' : 'quote-tab is-on'}
                    onClick={() => setPreviewing(false)}
                >
                    Edit
                </button>
                <button
                    type="button"
                    className={previewing ? 'quote-tab is-on' : 'quote-tab'}
                    onClick={() => setPreviewing(true)}
                >
                    Preview
                </button>
            </div>

            {previewing && (
                <div className="quote-print-stage" style={{ padding: '0 0 32px' }}>
                    <iframe
                        title="BOQ preview"
                        srcDoc={buildBoqHtml(currentDoc())}
                        style={{ width: '100%', minHeight: '297mm', border: '1px solid #eadfb8', background: '#fff', borderRadius: 8 }}
                    />
                </div>
            )}

            {!previewing && (
            <>
            {fromQuoteLabel && (
                <p style={{ color: '#4a7c59', margin: '0 0 14px', fontWeight: 600, fontSize: '0.9rem' }}>
                    Loaded from quotation {fromQuoteLabel}. Client, site, package inclusions and extra works are copied. Review rates before saving.
                </p>
            )}
            {fromTemplate && (
                <p style={{ color: '#4a7c59', margin: '0 0 14px', fontWeight: 600, fontSize: '0.9rem' }}>
                    Loaded from your default BOQ template. Client details stay empty for this quotation.
                </p>
            )}

            <PackageToggle
                value={form.basePackage}
                onChange={loadPackage}
                hint="Tap Standard, Premium or Luxury to load that package, then save and provide the quotation."
            />
            {hasTemplate && (
                <button
                    type="button"
                    onClick={loadDefaultTemplate}
                    style={{
                        ...actionBtn,
                        padding: '10px 18px',
                        borderRadius: 8,
                        marginBottom: 16,
                    }}
                >
                    DEFAULT TEMPLATE
                </button>
            )}

            <section style={{ background: '#fff', border: '1px solid #e8e0d5', borderRadius: 10, padding: 20, marginBottom: 18 }}>
                <h5 style={{ marginBottom: 14 }}>Client details</h5>
                <div className="row g-3">
                    <div className="col-md-4">
                        <label className="form-label fw-semibold">Client name *</label>
                        <input className="form-control" style={inputStyle} value={form.clientName} onChange={(e) => setField('clientName', e.target.value)} />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label fw-semibold">Phone</label>
                        <input className="form-control" value={form.clientPhone} onChange={(e) => setField('clientPhone', e.target.value)} />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label fw-semibold">Email</label>
                        <input className="form-control" type="email" value={form.clientEmail} onChange={(e) => setField('clientEmail', e.target.value)} />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label fw-semibold">Site location</label>
                        <input className="form-control" value={form.location} onChange={(e) => setField('location', e.target.value)} />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label fw-semibold">Plot / built-up area</label>
                        <input className="form-control" value={form.plotSize} onChange={(e) => setField('plotSize', e.target.value)} placeholder="e.g. 30x40 / 2400 sft" />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label fw-semibold">Document title</label>
                        <input className="form-control" value={form.title} onChange={(e) => setField('title', e.target.value)} />
                    </div>
                    <div className="col-12">
                        <label className="form-label fw-semibold">Notes (shown on quotation)</label>
                        <textarea className="form-control" rows={2} value={form.notes} onChange={(e) => setField('notes', e.target.value)} />
                    </div>
                </div>
            </section>

            <section style={{ background: '#fff', border: '1px solid #e8e0d5', borderRadius: 10, padding: 20, marginBottom: 18 }}>
                <h5 style={{ marginBottom: 8 }}>2. Add an item from another package</h5>
                <div className="row g-2 align-items-end">
                    <div className="col-md-3">
                        <label className="form-label fw-semibold">Category</label>
                        <select className="form-select" value={addCategory} onChange={(e) => setAddCategory(e.target.value)}>
                            {CATEGORY_KEYS.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                    <div className="col-md-2">
                        <label className="form-label fw-semibold">Package</label>
                        <select className="form-select" value={addPackage} onChange={(e) => setAddPackage(e.target.value)}>
                            {PACKAGE_LIST.map((pkg) => <option key={pkg.key} value={pkg.key}>{pkg.name}</option>)}
                        </select>
                    </div>
                    <div className="col-md-5">
                        <label className="form-label fw-semibold">Item</label>
                        <select className="form-select" value={addRowIndex} onChange={(e) => setAddRowIndex(e.target.value)} disabled={!addOptions.length}>
                            {addOptions.map((opt) => (
                                <option key={opt.rowIndex} value={opt.rowIndex}>{opt.description}</option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-2">
                        <button type="button" className="btn w-100" style={actionBtn} onClick={addFromCatalog} disabled={!addOptions.length}>
                            Add item
                        </button>
                    </div>
                </div>
                <button type="button" className="btn btn-sm mt-2" style={actionBtn} onClick={() => addCustomInCategory(addCategory)}>
                    + Add custom line (your own description & rate)
                </button>
            </section>

            <section style={{ background: '#fff', border: '1px solid #e8e0d5', borderRadius: 10, overflow: 'hidden', marginBottom: 18 }}>
                <div style={{ padding: '14px 18px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <h5 style={{ margin: 0 }}>3. Quantities, area & rates</h5>
                    <span style={{ color: '#666', fontSize: '0.88rem' }}>
                        Amount = Qty × {`Area (if > 0)`} × Rate · leave Area blank/0 for lump-sum or numbers
                    </span>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="table table-sm mb-0" style={{ minWidth: 980 }}>
                        <thead>
                            <tr style={{ background: '#1a1a1a', color: '#fff' }}>
                                <th style={{ padding: 10 }}>Description</th>
                                <th>Package</th>
                                <th>Unit</th>
                                <th>Qty</th>
                                <th>Area</th>
                                <th>Rate (₹)</th>
                                <th>Amount</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {form.items.length === 0 && (
                                <tr><td colSpan={8} style={{ padding: 20, color: '#888' }}>Load a package or add items to start.</td></tr>
                            )}
                            {grouped.map((group, gIdx) => (
                                <Fragment key={`${group.category}-${gIdx}`}>
                                    <tr style={{ background: '#f7f1e6' }}>
                                        <td colSpan={7} style={{ fontWeight: 600, letterSpacing: '0.03em' }}>{group.category}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="btn btn-sm"
                                                style={actionBtn}
                                                onClick={() => addCustomInCategory(group.category)}
                                            >
                                                + Custom
                                            </button>
                                        </td>
                                    </tr>
                                    {group.lines.map(({ item }) => {
                                        const row = item.rowIndex >= 0 ? CATEGORY_ROWS[item.category]?.[item.rowIndex] : null;
                                        return (
                                            <tr key={item.id}>
                                                <td style={{ minWidth: 280 }}>
                                                    <textarea
                                                        className="form-control form-control-sm"
                                                        rows={2}
                                                        value={item.description}
                                                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                                                    />
                                                </td>
                                                <td>
                                                    <select
                                                        className="form-select form-select-sm"
                                                        value={item.packageKey}
                                                        onChange={(e) => swapPackage(item, e.target.value)}
                                                        disabled={item.custom}
                                                    >
                                                        {PACKAGE_LIST.map((pkg) => (
                                                            <option key={pkg.key} value={pkg.key} disabled={row ? !row[pkg.key] : false}>
                                                                {pkg.name}
                                                            </option>
                                                        ))}
                                                        {item.custom && <option value="custom">Custom</option>}
                                                    </select>
                                                </td>
                                                <td>
                                                    <select className="form-select form-select-sm" value={item.unit} onChange={(e) => updateItem(item.id, { unit: e.target.value })}>
                                                        {UNITS.map((unit) => <option key={unit}>{unit}</option>)}
                                                    </select>
                                                </td>
                                                <td style={{ width: 80 }}>
                                                    <input type="number" min="0" step="any" className="form-control form-control-sm" value={item.quantity}
                                                        onChange={(e) => updateItem(item.id, { quantity: e.target.value })} />
                                                </td>
                                                <td style={{ width: 90 }}>
                                                    <input type="number" min="0" step="any" className="form-control form-control-sm" value={item.area}
                                                        onChange={(e) => updateItem(item.id, { area: e.target.value })} />
                                                </td>
                                                <td style={{ width: 110 }}>
                                                    <input type="number" min="0" step="any" className="form-control form-control-sm" value={item.rate}
                                                        onChange={(e) => updateItem(item.id, { rate: e.target.value })} />
                                                </td>
                                                <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{inr(lineAmount(item))}</td>
                                                <td>
                                                    <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => removeItem(item.id)}>×</button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section style={{ background: '#fff', border: '1px solid #e8e0d5', borderRadius: 10, padding: 20, display: 'flex', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'end' }}>
                    <div>
                        <label className="form-label fw-semibold">Tax / GST %</label>
                        <input type="number" min="0" step="any" className="form-control" style={{ width: 120 }} value={form.taxPercent}
                            onChange={(e) => setField('taxPercent', e.target.value)} />
                    </div>
                    <div>
                        <label className="form-label fw-semibold">Status</label>
                        <select className="form-select" value={form.status} onChange={(e) => setField('status', e.target.value)}>
                            <option value="draft">Draft</option>
                            <option value="sent">Sent to client</option>
                        </select>
                    </div>
                </div>
                <div style={{ textAlign: 'right', minWidth: 240 }}>
                    <div>Subtotal: <strong>{inr(totals.subtotal)}</strong></div>
                    <div>Tax: <strong>{inr(totals.taxAmount)}</strong></div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 600, marginTop: 6 }}>Total: {inr(totals.grandTotal)}</div>
                </div>
            </section>
            </>
            )}
        </QuoteShell>
    );
};

export default BoqBuilder;
