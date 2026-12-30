import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../../utils/adminAuth';
import {
    GOLD, INTERIOR_PACKAGES, INTERIOR_ROOMS, INTERIOR_UNITS, PROJECT_TYPES, TERM_FIELDS,
    applyCatalogMaterial, applyPackageToLine, catalogOptionsFor, downloadInteriorExcel, findInteriorMaster,
    inr, isoDate, lineAmounts, lineFromMaster, totalsFromQuote,
} from '../../../utils/interiorQuoteCalc';
import { QUOTE_PRINT_CSS } from '../quotes/QuoteLetterhead';
import InteriorQuoteSheet from './InteriorQuoteSheet';
import InteriorShell from './InteriorShell';

const ACTION_GOLD = '#c8a96e';
const actionBtn = { background: ACTION_GOLD, color: '#111', borderColor: ACTION_GOLD, fontWeight: 600 };

const OTHER = '__other__';

const CatalogSelect = ({ label, value, options, onChange, placeholder }) => {
    const known = [...new Set((options || []).map((opt) => String(opt).trim()).filter(Boolean))];
    const [forceCustom, setForceCustom] = useState(false);
    const isCustom = forceCustom || (Boolean(value) && !known.includes(value));

    return (
        <>
            <label>{label}</label>
            <select
                className="form-select"
                value={isCustom ? OTHER : (value || '')}
                onChange={(e) => {
                    const next = e.target.value;
                    if (next === OTHER) {
                        setForceCustom(true);
                        if (!value || known.includes(value)) onChange('');
                        return;
                    }
                    setForceCustom(false);
                    onChange(next);
                }}
            >
                <option value="">{placeholder || `Select ${label.toLowerCase()}`}</option>
                {known.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                <option value={OTHER}>Other (custom)</option>
            </select>
            {isCustom && (
                <input
                    className="form-control mt-1"
                    placeholder={`Type custom ${label.toLowerCase()}`}
                    value={known.includes(value) ? '' : (value || '')}
                    onChange={(e) => onChange(e.target.value)}
                />
            )}
        </>
    );
};

const emptyForm = (packageKey = 'premium') => ({
    clientName: '',
    projectName: '',
    siteLocation: '',
    contactNumber: '',
    email: '',
    projectType: 'Residential',
    carpetArea: '',
    builtUpArea: '',
    quoteDate: isoDate(new Date()),
    validUntil: isoDate(new Date(Date.now() + 30 * 86400000)),
    preparedBy: 'AVE Construction & Interiors',
    status: 'draft',
    package: packageKey,
    items: [],
    discountType: 'percent',
    discountValue: 0,
    gstPercent: 18,
    terms: {},
    paymentSchedule: [],
    notes: '',
});

const InteriorBuilder = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const startPackage = ['standard', 'premium', 'luxury'].includes(params.get('package'))
        ? params.get('package')
        : 'premium';

    const [form, setForm] = useState(() => emptyForm(startPackage));
    const [masters, setMasters] = useState([]);
    const [settings, setSettings] = useState(null);
    const [versions, setVersions] = useState([]);
    const [room, setRoom] = useState('Living Room');
    const [loading, setLoading] = useState(Boolean(id));
    const [saving, setSaving] = useState(false);
    const [previewing, setPreviewing] = useState(false);
    const [quoteNumber, setQuoteNumber] = useState('');

    const calc = useMemo(() => totalsFromQuote(form), [form]);
    const roomMeta = INTERIOR_ROOMS.find((row) => row.key === room) || INTERIOR_ROOMS[0];
    const catalog = masters.filter((item) => item.active !== false && item.category === roomMeta.category);
    const roomItems = form.items.filter((item) => item.room === room);

    useEffect(() => {
        const boot = async () => {
            try {
                const [masterRes, settingRes] = await Promise.all([
                    fetch('/api/interior-quotes/masters', { headers: adminAuthHeaders() }),
                    fetch('/api/interior-quotes/settings', { headers: adminAuthHeaders() }),
                ]);
                const masterData = await masterRes.json();
                const settingData = await settingRes.json();
                if (!masterRes.ok) throw new Error(masterData.error || 'Could not load catalog');
                setMasters(masterData.items || []);
                const nextSettings = settingData.settings;
                setSettings(nextSettings);
                if (!id && nextSettings) {
                    setForm((prev) => ({
                        ...prev,
                        preparedBy: nextSettings.preparedBy || prev.preparedBy,
                        gstPercent: nextSettings.defaultGstPercent ?? prev.gstPercent,
                        package: params.get('package') || nextSettings.defaultPackage || prev.package,
                        terms: { ...(nextSettings.terms || {}), ...prev.terms },
                        paymentSchedule: (nextSettings.paymentStages || []).map((row) => ({
                            name: row.name, percent: row.percent, amountType: 'percent', amount: 0,
                        })),
                    }));
                }
            } catch (err) {
                toast.error(err.message);
            }
        };
        boot();
    }, [id, params]);

    useEffect(() => {
        if (!id) return undefined;
        let alive = true;
        const load = async () => {
            try {
                const res = await fetch(`/api/interior-quotes/${id}`, { headers: adminAuthHeaders() });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Quotation not found');
                if (!alive) return;
                const quote = data.quote;
                setQuoteNumber(quote.quoteNumber || '');
                setVersions(data.versions || []);
                setForm({
                    ...emptyForm(quote.package || 'premium'),
                    ...quote,
                    quoteDate: isoDate(quote.quoteDate) || isoDate(new Date()),
                    validUntil: isoDate(quote.validUntil),
                    items: quote.items || [],
                    terms: quote.terms || {},
                    paymentSchedule: quote.paymentSchedule || [],
                });
            } catch (err) {
                toast.error(err.message);
            } finally {
                if (alive) setLoading(false);
            }
        };
        load();
        return () => { alive = false; };
    }, [id]);

    const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
    const setTerm = (key, value) => setForm((prev) => ({ ...prev, terms: { ...prev.terms, [key]: value } }));

    const updateLine = (lineKey, patch) => {
        setForm((prev) => ({
            ...prev,
            items: prev.items.map((item, i) => (lineKey === (item._id || `idx-${i}`) ? { ...item, ...patch } : item)),
        }));
    };

    const lineKey = (item, index) => item._id || `idx-${index}`;

    const addMaster = (master) => {
        setForm((prev) => ({
            ...prev,
            items: [...prev.items, lineFromMaster(master, prev.package, room)],
        }));
    };

    const addBlank = () => {
        setForm((prev) => ({
            ...prev,
            items: [...prev.items, lineFromMaster({
                category: roomMeta.category, name: 'Custom item', unit: 'Sq.ft', packages: {},
            }, prev.package, room)],
        }));
    };

    const removeLine = (key) => {
        setForm((prev) => ({
            ...prev,
            items: prev.items.filter((item, i) => lineKey(item, i) !== key),
        }));
    };

    const applyPackage = (packageKey) => {
        setForm((prev) => ({
            ...prev,
            package: packageKey,
            items: prev.items.map((item) => {
                const master = findInteriorMaster(masters, item);
                return applyPackageToLine(item, master, packageKey);
            }),
        }));
    };

    const save = async (thenPrint = false, exportKind = '') => {
        if (!form.clientName.trim()) return toast.warn('Enter the client name first');
        setSaving(true);
        try {
            const payload = { ...form, ...calc, paymentSchedule: calc.payments };
            const url = id ? `/api/interior-quotes/${id}` : '/api/interior-quotes/';
            const res = await fetch(url, {
                method: id ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Save failed');
            toast.success(thenPrint ? 'Quotation ready to export' : 'Quotation saved');
            const saved = data.quote;
            setQuoteNumber(saved.quoteNumber || '');
            if (thenPrint && saved?._id) {
                const query = exportKind ? `?export=${exportKind}` : '';
                navigate(`/admin/interiors/${saved._id}/print${query}`);
                return;
            }
            if (!id && saved?._id) navigate(`/admin/interiors/${saved._id}`, { replace: true });
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const exportQuote = async (kind) => {
        if (kind === 'excel') {
            try {
                await downloadInteriorExcel({ ...form, quoteNumber, grandTotal: calc.grandTotal });
                toast.success('Excel downloaded');
            } catch (err) {
                toast.error(err.message || 'Excel export failed');
            }
            return;
        }
        save(true, kind);
    };

    const share = async () => {
        if (!id) return toast.warn('Save the quotation first to share');
        const url = `${window.location.origin}/admin/interiors/${id}/print`;
        const text = `AVE Interior quotation ${quoteNumber || id} — ${form.clientName} — ${inr(calc.grandTotal)}\n${url}`;
        try {
            await navigator.clipboard.writeText(text);
            toast.success('Share link copied');
        } catch {
            window.location.href = `mailto:?subject=${encodeURIComponent('AVE Interior Quotation')}&body=${encodeURIComponent(text)}`;
        }
    };

    const revise = async () => {
        if (!id) return;
        try {
            const res = await fetch(`/api/interior-quotes/${id}/revise`, { method: 'POST', headers: adminAuthHeaders() });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Revision failed');
            toast.success(data.msg);
            navigate(`/admin/interiors/${data.quote._id}`);
        } catch (err) {
            toast.error(err.message);
        }
    };

    if (loading) {
        return <InteriorShell title="Interior Quotation"><p>Loading quotation…</p></InteriorShell>;
    }

    return (
        <InteriorShell
            title="Interior Quotation"
            subtitle="Select the room, add items, enter quantity — rates fill from the package and stay editable."
            actions={(
                <>
                    <button type="button" className="btn btn-sm" style={actionBtn} disabled={saving} onClick={() => save(false)}>
                        {saving ? 'Saving…' : 'Save'}
                    </button>
                    <button type="button" className="btn btn-sm" style={actionBtn} disabled={saving} onClick={() => exportQuote('excel')}>
                        Save Excel
                    </button>
                    <button type="button" className="btn btn-sm" style={actionBtn} disabled={saving} onClick={() => exportQuote('pdf')}>
                        Save PDF
                    </button>
                    <button type="button" className="btn btn-sm" style={actionBtn} disabled={saving} onClick={() => exportQuote('image')}>
                        Save Image
                    </button>
                    <button type="button" className="btn btn-sm" style={actionBtn} disabled={saving} onClick={() => exportQuote('print')}>
                        Print
                    </button>
                    <button type="button" className="btn btn-sm" style={actionBtn} onClick={share}>Share</button>
                    {id && (
                        <button type="button" className="btn btn-sm" style={actionBtn} onClick={revise}>New revision</button>
                    )}
                </>
            )}
        >
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => setPreviewing(false)}>Edit</button>
                <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => setPreviewing(true)}>Preview</button>
            </div>
            {previewing && (
                <div className="quote-print-stage" style={{ padding: '0 0 32px' }}>
                    <style>{QUOTE_PRINT_CSS}</style>
                    <InteriorQuoteSheet
                        quote={{ ...form, quoteNumber: quoteNumber || 'Draft' }}
                        calc={calc}
                        settings={settings}
                    />
                </div>
            )}
            {!previewing && (
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.55fr) minmax(280px, 0.7fr)', gap: 16, alignItems: 'start' }} className="interior-layout">
                <style>{`
                    @media (max-width: 992px) { .interior-layout { grid-template-columns: 1fr !important; } }
                `}</style>
                <div>
                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16, marginBottom: 14 }}>
                        <div style={{ fontWeight: 800, letterSpacing: '0.08em', fontSize: 12, marginBottom: 12 }}>1. PROJECT DETAILS</div>
                        <div className="row g-2">
                            <div className="col-md-4"><label>Client name</label><input className="form-control" value={form.clientName} onChange={(e) => setField('clientName', e.target.value)} /></div>
                            <div className="col-md-4"><label>Project name</label><input className="form-control" value={form.projectName} onChange={(e) => setField('projectName', e.target.value)} /></div>
                            <div className="col-md-4"><label>Site location</label><input className="form-control" value={form.siteLocation} onChange={(e) => setField('siteLocation', e.target.value)} /></div>
                            <div className="col-md-3"><label>Contact</label><input className="form-control" value={form.contactNumber} onChange={(e) => setField('contactNumber', e.target.value)} /></div>
                            <div className="col-md-3"><label>Email</label><input className="form-control" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} /></div>
                            <div className="col-md-3"><label>Project type</label>
                                <select className="form-select" value={form.projectType} onChange={(e) => setField('projectType', e.target.value)}>
                                    {PROJECT_TYPES.map((type) => <option key={type}>{type}</option>)}
                                </select>
                            </div>
                            <div className="col-md-3"><label>Status</label>
                                <select className="form-select" value={form.status} onChange={(e) => setField('status', e.target.value)}>
                                    <option value="draft">Draft</option>
                                    <option value="sent">Sent</option>
                                    <option value="approved">Approved</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                            </div>
                            <div className="col-md-3"><label>Carpet area</label><input className="form-control" value={form.carpetArea} onChange={(e) => setField('carpetArea', e.target.value)} /></div>
                            <div className="col-md-3"><label>Built-up area</label><input className="form-control" value={form.builtUpArea} onChange={(e) => setField('builtUpArea', e.target.value)} /></div>
                            <div className="col-md-3"><label>Quotation date</label><input className="form-control" type="date" value={form.quoteDate} onChange={(e) => setField('quoteDate', e.target.value)} /></div>
                            <div className="col-md-3"><label>Valid until</label><input className="form-control" type="date" value={form.validUntil} onChange={(e) => setField('validUntil', e.target.value)} /></div>
                            <div className="col-md-6"><label>Prepared by</label><input className="form-control" value={form.preparedBy} onChange={(e) => setField('preparedBy', e.target.value)} /></div>
                            <div className="col-md-6"><label>Quotation number</label><input className="form-control" value={quoteNumber || 'Assigned on save'} disabled /></div>
                        </div>
                    </div>

                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16, marginBottom: 14 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
                            <div style={{ fontWeight: 800, letterSpacing: '0.08em', fontSize: 12 }}>2. PACKAGE</div>
                            <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => applyPackage(form.package)}>Re-apply package rates</button>
                        </div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {INTERIOR_PACKAGES.map((pkg) => (
                                <button
                                    key={pkg.key}
                                    type="button"
                                    onClick={() => applyPackage(pkg.key)}
                                    style={{
                                        minWidth: 110, border: `2px solid ${pkg.color}`, borderRadius: 99, padding: '8px 14px',
                                        fontWeight: 800, cursor: 'pointer',
                                        background: form.package === pkg.key ? pkg.color : '#fff',
                                        color: form.package === pkg.key && pkg.key !== 'premium' ? '#fff' : '#111',
                                    }}
                                >
                                    {pkg.label}
                                </button>
                            ))}
                        </div>
                        <p style={{ margin: '10px 0 0', fontSize: 12, color: '#777' }}>
                            Package fills material, brand, hardware, finish and rates from the Admin Panel. You can still edit every line.
                        </p>
                    </div>

                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16, marginBottom: 14 }}>
                        <div style={{ fontWeight: 800, letterSpacing: '0.08em', fontSize: 12, marginBottom: 10 }}>3. ROOM-WISE BOQ</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                            {INTERIOR_ROOMS.map((row) => (
                                <button
                                    key={row.key}
                                    type="button"
                                    onClick={() => setRoom(row.key)}
                                    style={{
                                        border: '1px solid #eadfb8', borderRadius: 99, padding: '6px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                                        background: room === row.key ? GOLD : '#fff',
                                    }}
                                >
                                    {row.key} · {inr(calc.roomTotals[row.key] || 0)}
                                </button>
                            ))}
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Add from {roomMeta.category}</div>
                        <p style={{ fontSize: 12, color: '#777', marginTop: -4 }}>After adding an item (TV Unit, wardrobe, etc.), choose material, brand, finish and hardware from the catalog dropdowns.</p>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                            {catalog.map((master) => (
                                <button
                                    key={master._id}
                                    type="button"
                                    onClick={() => addMaster(master)}
                                    style={{ border: '1px solid #d9cda8', background: '#fff', borderRadius: 8, padding: '6px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                                >
                                    + {master.name}
                                </button>
                            ))}
                            <button type="button" onClick={addBlank} style={{ border: '1px dashed #cfc6b0', background: '#faf8f2', borderRadius: 8, padding: '6px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                                + Custom item
                            </button>
                        </div>

                        {roomItems.length === 0 && <p style={{ color: '#777', fontSize: 13 }}>No items in this room yet. Click a catalog item to add it.</p>}
                        {form.items.map((item, index) => {
                            if (item.room !== room) return null;
                            const key = lineKey(item, index);
                            const amt = lineAmounts(item);
                            const master = findInteriorMaster(masters, item);
                            const options = catalogOptionsFor(master, settings);
                            return (
                                <div key={key} style={{ borderTop: '1px solid #f0ead8', padding: '12px 0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                                        <strong>{item.name}</strong>
                                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                            <select className="form-select form-select-sm" style={{ width: 130 }} value={item.status} onChange={(e) => updateLine(key, { status: e.target.value })}>
                                                <option value="included">Included</option>
                                                <option value="optional">Optional</option>
                                                <option value="excluded">Excluded</option>
                                            </select>
                                            {item.status === 'optional' && (
                                                <label style={{ fontSize: 12, margin: 0 }}>
                                                    <input type="checkbox" checked={Boolean(item.optionalSelected)} onChange={(e) => updateLine(key, { optionalSelected: e.target.checked })} /> Add to total
                                                </label>
                                            )}
                                            <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => removeLine(key)}>Remove</button>
                                        </div>
                                    </div>
                                    <div className="row g-2">
                                        <div className="col-md-6"><label>Specification</label><input className="form-control" value={item.specification} onChange={(e) => updateLine(key, { specification: e.target.value })} /></div>
                                        <div className="col-md-3">
                                            <CatalogSelect
                                                label="Material"
                                                value={item.material}
                                                options={options.materials}
                                                placeholder="Select material"
                                                onChange={(value) => updateLine(key, applyCatalogMaterial(item, master, value))}
                                            />
                                        </div>
                                        <div className="col-md-3">
                                            <CatalogSelect label="Brand" value={item.brand} options={options.brands} placeholder="Select brand" onChange={(value) => updateLine(key, { brand: value })} />
                                        </div>
                                        <div className="col-md-3">
                                            <CatalogSelect label="Finish" value={item.finish} options={options.finishes} placeholder="Select finish" onChange={(value) => updateLine(key, { finish: value })} />
                                        </div>
                                        <div className="col-md-3">
                                            <CatalogSelect label="Hardware" value={item.hardware} options={options.hardware} placeholder="Select hardware" onChange={(value) => updateLine(key, { hardware: value })} />
                                        </div>
                                        <div className="col-md-2">
                                            <CatalogSelect label="Thickness" value={item.thickness} options={options.thicknesses} placeholder="Select" onChange={(value) => updateLine(key, { thickness: value })} />
                                        </div>
                                        <div className="col-md-2"><label>Size</label><input className="form-control" type="number" min="0" step="0.01" value={item.size} onChange={(e) => updateLine(key, { size: e.target.value, quantity: e.target.value })} /></div>
                                        <div className="col-md-2"><label>Unit</label>
                                            <select className="form-select" value={item.unit} onChange={(e) => updateLine(key, { unit: e.target.value })}>
                                                {INTERIOR_UNITS.map((unit) => <option key={unit}>{unit}</option>)}
                                            </select>
                                        </div>
                                        <div className="col-md-2"><label>Qty</label><input className="form-control" type="number" min="0" step="0.01" value={item.quantity} onChange={(e) => updateLine(key, { quantity: e.target.value, size: e.target.value })} /></div>
                                        <div className="col-md-3"><label>Material rate (₹)</label><input className="form-control" type="number" min="0" step="0.01" value={item.materialRate} onChange={(e) => updateLine(key, { materialRate: e.target.value })} /></div>
                                        <div className="col-md-3"><label>Labour rate (₹)</label><input className="form-control" type="number" min="0" step="0.01" value={item.labourRate} onChange={(e) => updateLine(key, { labourRate: e.target.value })} /></div>
                                        <div className="col-md-2"><label>Item discount</label><input className="form-control" type="number" min="0" step="0.01" value={item.discount} onChange={(e) => updateLine(key, { discount: e.target.value })} /></div>
                                        <div className="col-md-4" style={{ display: 'flex', alignItems: 'end' }}>
                                            <div style={{ background: '#f7f4ea', border: '1px solid #eadfb8', borderRadius: 8, padding: '8px 10px', width: '100%', fontWeight: 800 }}>
                                                {amt.size || 0} × ({inr(amt.materialRate)} + {inr(amt.labourRate)}) = {inr(amt.total)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16, marginBottom: 14 }}>
                        <div style={{ fontWeight: 800, letterSpacing: '0.08em', fontSize: 12, marginBottom: 10 }}>4. TERMS &amp; CONDITIONS</div>
                        {TERM_FIELDS.map((field) => (
                            <div key={field.key} style={{ marginBottom: 10 }}>
                                <label>{field.label}</label>
                                <textarea className="form-control" rows={2} value={form.terms?.[field.key] || ''} onChange={(e) => setTerm(field.key, e.target.value)} />
                            </div>
                        ))}
                        <label>Internal notes</label>
                        <textarea className="form-control" rows={2} value={form.notes} onChange={(e) => setField('notes', e.target.value)} />
                    </div>
                </div>

                <div style={{ position: 'sticky', top: 16 }}>
                    <div className="quote-dark" style={{ background: '#111', color: '#fff', borderRadius: 14, padding: 16, borderBottom: `3px solid ${GOLD}`, marginBottom: 12 }}>
                        <div className="quote-gold" style={{ color: GOLD, letterSpacing: '0.12em', fontSize: 11, fontWeight: 800 }}>LIVE TOTALS</div>
                        <div style={{ fontWeight: 800, marginTop: 4 }}>{form.package.toUpperCase()} PACKAGE</div>
                        {quoteNumber && <div style={{ fontSize: 13, opacity: 0.8 }}>{quoteNumber}{form.version > 1 ? ` · V${form.version}` : ''}</div>}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}><span>Subtotal</span><strong>{inr(calc.subtotal)}</strong></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}><span>Discount</span><strong>{inr(calc.discount)}</strong></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}><span>GST {form.gstPercent}%</span><strong>{inr(calc.gstAmount)}</strong></div>
                        <div style={{ borderTop: '1px solid #333', marginTop: 12, paddingTop: 12, display: 'flex', justifyContent: 'space-between' }}>
                            <span className="quote-gold" style={{ color: GOLD, fontWeight: 800 }}>Grand total</span>
                            <span className="quote-gold" style={{ color: GOLD, fontWeight: 800, fontSize: '1.25rem' }}>{inr(calc.grandTotal)}</span>
                        </div>
                    </div>
                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16, marginBottom: 12 }}>
                        <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 8 }}>QUOTE LEVEL</div>
                        <label>Discount type</label>
                        <select className="form-select" value={form.discountType} onChange={(e) => setField('discountType', e.target.value)}>
                            <option value="percent">Percent</option>
                            <option value="fixed">Amount</option>
                        </select>
                        <label className="mt-2">Discount</label>
                        <input className="form-control" type="number" min="0" step="0.01" value={form.discountValue} onChange={(e) => setField('discountValue', e.target.value)} />
                        <label className="mt-2">GST %</label>
                        <input className="form-control" type="number" min="0" step="0.1" value={form.gstPercent} onChange={(e) => setField('gstPercent', e.target.value)} />
                    </div>
                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16, marginBottom: 12 }}>
                        <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 8 }}>ROOM TOTALS</div>
                        {INTERIOR_ROOMS.map((row) => (
                            <div key={row.key} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                                <span>{row.key}</span><strong>{inr(calc.roomTotals[row.key] || 0)}</strong>
                            </div>
                        ))}
                    </div>
                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16 }}>
                        <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 8 }}>PAYMENTS</div>
                        {calc.payments.map((stage) => (
                            <div key={stage.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                                <span>{stage.name} · {stage.percent}%</span><strong>{inr(stage.amount)}</strong>
                            </div>
                        ))}
                        {versions.length > 1 && (
                            <div style={{ marginTop: 12, fontSize: 12 }}>
                                <strong>Versions:</strong> {versions.map((row) => `V${row.version}`).join(' · ')}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            )}
        </InteriorShell>
    );
};

export default InteriorBuilder;
