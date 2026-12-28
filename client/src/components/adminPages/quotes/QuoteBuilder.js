import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../../utils/adminAuth';
import {
    FLOORS, GOLD, ITEM_STATUS, MEASURE_TYPES, PROJECT_TYPES, QUOTE_STATUS, ROOMS, UNITS,
    inr, lineAmounts, lineFromMaster, measureQty, packageLabel, remapItemsToPackage, totalsFromQuote, withLineIds,
} from '../../../utils/quoteCalc';
import QuoteShell from './QuoteShell';
import PackageToggle from './PackageToggle';

const today = () => new Date().toISOString().slice(0, 10);
const plusDays = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
};

const EMPTY = {
    clientName: '',
    projectName: '',
    siteLocation: '',
    contactNumber: '',
    email: '',
    projectType: 'Residential',
    plotSize: '',
    builtUpArea: '',
    floorsCount: 'G+1',
    quoteDate: today(),
    validUntil: plusDays(30),
    preparedBy: 'AVE Construction & Interiors',
    package: 'premium',
    items: [],
    discountType: 'percent',
    discountValue: 0,
    gstPercent: 18,
    transportation: 0,
    showBreakupOnQuote: false,
    inclusions: '',
    exclusions: '',
    specifications: '',
    timeline: '',
    warranty: '',
    clientResponsibilities: '',
    additionalConditions: '',
    priceValidity: '',
    paymentSchedule: [],
    notes: '',
    status: 'draft',
};

const QuoteBuilder = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [form, setForm] = useState(EMPTY);
    const [masters, setMasters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [tab, setTab] = useState('details');
    const [floor, setFloor] = useState('Ground Floor');
    const [room, setRoom] = useState('Whole Floor');
    const [addCategory, setAddCategory] = useState('');
    const [addMasterId, setAddMasterId] = useState('');
    const [expanded, setExpanded] = useState('');
    const [calcFor, setCalcFor] = useState(null);
    const [calc, setCalc] = useState({ type: 'floor', length: '', width: '', height: '', depth: '', thickness: '', openings: '' });
    const [filterFloor, setFilterFloor] = useState('All');
    const [filterCategory, setFilterCategory] = useState('All');
    const [versions, setVersions] = useState([]);

    const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            try {
                const [masterRes, settingsRes] = await Promise.all([
                    fetch('/api/quotes/masters', { headers: adminAuthHeaders() }),
                    fetch('/api/quotes/settings', { headers: adminAuthHeaders() }),
                ]);
                const masterData = await masterRes.json();
                const settingsData = await settingsRes.json();
                if (!masterRes.ok) throw new Error(masterData.error || 'Could not load catalog');
                if (!cancelled) {
                    setMasters(masterData.items || []);
                    const cats = [...new Set((masterData.items || []).map((i) => i.category))];
                    if (cats[0]) setAddCategory(cats[0]);
                }
                if (id) {
                    const res = await fetch(`/api/quotes/${id}`, { headers: adminAuthHeaders() });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Could not load quotation');
                    if (cancelled) return;
                    setForm({
                        ...EMPTY,
                        ...data.quote,
                        quoteDate: data.quote.quoteDate ? String(data.quote.quoteDate).slice(0, 10) : today(),
                        validUntil: data.quote.validUntil ? String(data.quote.validUntil).slice(0, 10) : '',
                        items: withLineIds(data.quote.items || []),
                    });
                    setVersions(data.versions || []);
                } else if (settingsData.settings) {
                    const s = settingsData.settings;
                    const pkgKey = searchParams.get('package');
                    const validPkg = ['standard', 'premium', 'luxury'].includes(pkgKey)
                        ? pkgKey
                        : (s.defaultPackage || 'premium');
                    const catalog = masterData.items || [];
                    if (cancelled) return;
                    setForm((prev) => ({
                        ...prev,
                        preparedBy: s.preparedBy || prev.preparedBy,
                        gstPercent: s.defaultGstPercent ?? 18,
                        package: validPkg,
                        inclusions: s.terms?.inclusions || '',
                        exclusions: s.terms?.exclusions || '',
                        specifications: s.terms?.specifications || '',
                        timeline: s.terms?.timeline || '',
                        warranty: s.terms?.warranty || '',
                        clientResponsibilities: s.terms?.clientResponsibilities || '',
                        additionalConditions: s.terms?.additionalConditions || '',
                        priceValidity: s.terms?.priceValidity || '',
                        paymentSchedule: (s.paymentStages || []).map((row) => ({
                            name: row.name, percent: row.percent, amountType: 'percent', amount: 0,
                        })),
                        items: pkgKey
                            ? catalog.map((m) => lineFromMaster(m, validPkg, { floor: 'Ground Floor', room: 'Whole Floor' }))
                            : prev.items,
                    }));
                }
            } catch (err) {
                toast.error(err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => { cancelled = true; };
    }, [id, searchParams]);

    const categories = useMemo(() => [...new Set(masters.map((m) => m.category))], [masters]);
    const masterOptions = masters.filter((m) => m.category === addCategory);
    const totals = useMemo(() => totalsFromQuote(form), [form]);
    const visibleItems = form.items.filter((item) => {
        if (filterFloor !== 'All' && item.floor !== filterFloor) return false;
        if (filterCategory !== 'All' && item.category !== filterCategory) return false;
        return true;
    });

    const updateItem = (lineId, patch) => {
        setForm((prev) => ({
            ...prev,
            items: prev.items.map((item) => (item.id === lineId ? { ...item, ...patch } : item)),
        }));
    };

    const addItem = () => {
        const master = masters.find((m) => m._id === addMasterId);
        if (!master) return toast.warn('Select a BOQ item');
        const line = lineFromMaster(master, form.package, { floor, room });
        setForm((prev) => ({ ...prev, items: [...prev.items, line] }));
        setExpanded(line.id);
    };

    const addCategoryItems = () => {
        const rows = masters.filter((m) => m.category === addCategory);
        if (!rows.length) return;
        const lines = rows.map((m) => lineFromMaster(m, form.package, { floor, room }));
        setForm((prev) => ({ ...prev, items: [...prev.items, ...lines] }));
        toast.success(`Added ${lines.length} ${addCategory} items to ${floor}`);
    };

    const applyPackage = (packageKey) => {
        setForm((prev) => {
            const items = prev.items.length
                ? remapItemsToPackage(prev.items, masters, packageKey)
                : masters.map((m) => lineFromMaster(m, packageKey, { floor, room }));
            return { ...prev, package: packageKey, items };
        });
        toast.success(`${packageLabel(packageKey)} package selected`);
    };

    const applyMeasure = () => {
        const qty = measureQty(calc);
        if (!calcFor) return;
        updateItem(calcFor, {
            quantity: qty,
            length: calc.length,
            width: calc.width,
            height: calc.height,
            depth: calc.depth,
            openings: calc.openings,
        });
        setCalcFor(null);
    };

    const payload = () => {
        const { items, ...rest } = form;
        return {
            ...rest,
            items: items.map(({ id, brands, materials, ...item }) => item),
        };
    };

    const handleSave = async (thenPrint = false) => {
        if (!form.clientName.trim()) {
            setTab('details');
            return toast.warn('Enter the client name first');
        }
        setSaving(true);
        try {
            const url = id ? `/api/quotes/${id}` : '/api/quotes/';
            const res = await fetch(url, {
                method: id ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify(payload()),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Save failed');
            toast.success(thenPrint ? 'Quotation ready' : 'Quotation saved');
            const saved = data.quote;
            if (thenPrint && saved?._id) {
                navigate(`/admin/quotes/${saved._id}/print`);
                return;
            }
            if (!id) navigate(`/admin/quotes/${saved._id}`, { replace: true });
            else setForm((prev) => ({ ...prev, ...saved, items: withLineIds(saved.items || prev.items) }));
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <QuoteShell title="Construction Quotation"><p>Loading catalog…</p></QuoteShell>;

    const num = (item, field) => (
        <input type="number" min="0" step="any" className="form-control form-control-sm" value={item[field] ?? ''}
            onChange={(e) => updateItem(item.id, { [field]: e.target.value })} />
    );

    return (
        <QuoteShell
            title={id ? `Edit ${form.quoteNumber || 'quotation'}${form.version > 1 ? ` V${form.version}` : ''}` : 'New Construction Quotation'}
            subtitle="Tap Standard, Premium or Luxury — then save and provide the quotation."
            actions={
                <>
                    <button type="button" className="btn btn-sm" style={{ background: '#fff', color: '#111', fontWeight: 800, border: '1px solid #fff' }} disabled={saving} onClick={() => handleSave(false)}>
                        {saving ? 'Saving…' : 'Save'}
                    </button>
                    <button type="button" className="btn btn-sm" style={{ background: GOLD, color: '#111', fontWeight: 800 }} disabled={saving} onClick={() => handleSave(true)}>
                        Provide quotation
                    </button>
                </>
            }
        >
            <PackageToggle
                value={form.package}
                onChange={applyPackage}
                hint={form.items.length
                    ? `${packageLabel(form.package)} is active on ${form.items.length} BOQ lines. Tap another package to switch specifications and rates.`
                    : 'Tap a package to load the BOQ and create the quotation.'}
            />

            {versions.length > 1 && (
                <div style={{ marginBottom: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {versions.map((v) => (
                        <Link key={v._id} to={`/admin/quotes/${v._id}`} className="btn btn-sm" style={{ background: v._id === id ? GOLD : '#fff' }}>
                            V{v.version} · {inr(v.grandTotal)}
                        </Link>
                    ))}
                </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                {[['details', '1. Project'], ['boq', '2. BOQ'], ['terms', '3. Scope & Payments'], ['summary', '4. Summary']].map(([key, label]) => (
                    <button
                        key={key}
                        type="button"
                        className={`quote-tab${tab === key ? ' is-on' : ''}`}
                        onClick={() => setTab(key)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            <div className="quote-dark" style={{ background: '#111', borderRadius: 12, padding: 14, marginBottom: 14, display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div>
                    <div className="quote-gold" style={{ fontSize: 12, letterSpacing: '0.12em', fontWeight: 800 }}>{packageLabel(form.package)} PACKAGE</div>
                    <div style={{ fontWeight: 700, color: '#fff' }}>{form.clientName || 'New client'} · {form.projectName || 'Untitled project'}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: '#e8e8e8' }}>Grand total</div>
                    <div className="quote-gold" style={{ fontSize: '1.4rem', fontWeight: 800 }}>{inr(totals.grandTotal)}</div>
                </div>
            </div>

            {tab === 'details' && (
                <section style={{ background: '#fff', borderRadius: 12, padding: 18, color: '#1a1a1a' }}>
                    <div className="row g-3">
                        <div className="col-md-4"><label>Client Name *</label><input className="form-control" value={form.clientName} onChange={(e) => setField('clientName', e.target.value)} /></div>
                        <div className="col-md-4"><label>Project Name</label><input className="form-control" value={form.projectName} onChange={(e) => setField('projectName', e.target.value)} /></div>
                        <div className="col-md-4"><label>Site Location</label><input className="form-control" value={form.siteLocation} onChange={(e) => setField('siteLocation', e.target.value)} /></div>
                        <div className="col-md-4"><label>Contact Number</label><input className="form-control" value={form.contactNumber} onChange={(e) => setField('contactNumber', e.target.value)} /></div>
                        <div className="col-md-4"><label>Email</label><input className="form-control" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} /></div>
                        <div className="col-md-4"><label>Project Type</label>
                            <select className="form-select" value={form.projectType} onChange={(e) => setField('projectType', e.target.value)}>
                                {PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}
                            </select>
                        </div>
                        <div className="col-md-3"><label>Plot Size</label><input className="form-control" value={form.plotSize} onChange={(e) => setField('plotSize', e.target.value)} /></div>
                        <div className="col-md-3"><label>Built-up Area</label><input className="form-control" value={form.builtUpArea} onChange={(e) => setField('builtUpArea', e.target.value)} /></div>
                        <div className="col-md-3"><label>Number of Floors</label><input className="form-control" value={form.floorsCount} onChange={(e) => setField('floorsCount', e.target.value)} placeholder="G+1 / G+2 / G+3" /></div>
                        <div className="col-md-3"><label>Prepared By</label><input className="form-control" value={form.preparedBy} onChange={(e) => setField('preparedBy', e.target.value)} /></div>
                        <div className="col-md-3"><label>Quotation Date</label><input type="date" className="form-control" value={form.quoteDate || ''} onChange={(e) => setField('quoteDate', e.target.value)} /></div>
                        <div className="col-md-3"><label>Valid Until</label><input type="date" className="form-control" value={form.validUntil || ''} onChange={(e) => setField('validUntil', e.target.value)} /></div>
                        <div className="col-md-3"><label>Status</label>
                            <select className="form-select" value={form.status} onChange={(e) => setField('status', e.target.value)}>
                                {QUOTE_STATUS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                            </select>
                        </div>
                        <div className="col-md-3"><label>Quotation No.</label><input className="form-control" value={form.quoteNumber || 'Assigned on save'} disabled /></div>
                    </div>
                </section>
            )}

            {tab === 'boq' && (
                <section>
                    <div style={{ background: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 }}>
                        <div className="row g-2 align-items-end">
                            <div className="col-md-2"><label>Floor</label>
                                <select className="form-select" value={floor} onChange={(e) => setFloor(e.target.value)}>{FLOORS.map((f) => <option key={f}>{f}</option>)}</select>
                            </div>
                            <div className="col-md-2"><label>Room / Area</label>
                                <select className="form-select" value={room} onChange={(e) => setRoom(e.target.value)}>{ROOMS.map((r) => <option key={r}>{r}</option>)}</select>
                            </div>
                            <div className="col-md-3"><label>Category</label>
                                <select className="form-select" value={addCategory} onChange={(e) => setAddCategory(e.target.value)}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
                            </div>
                            <div className="col-md-3"><label>BOQ item</label>
                                <select className="form-select" value={addMasterId} onChange={(e) => setAddMasterId(e.target.value)}>
                                    <option value="">Select item</option>
                                    {masterOptions.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
                                </select>
                            </div>
                            <div className="col-md-2 d-flex gap-1 flex-wrap">
                                <button type="button" className="btn btn-sm" style={{ background: GOLD, color: '#111', fontWeight: 800 }} onClick={addItem}>Add</button>
                                <button type="button" className="btn btn-sm btn-outline-dark" onClick={addCategoryItems}>Add category</button>
                            </div>
                            <div className="col-12">
                                <button type="button" className="btn btn-link px-0" onClick={() => {
                                    const line = {
                                        ...lineFromMaster({
                                            _id: '', category: addCategory || 'Miscellaneous', subCategory: '', name: 'Custom item',
                                            description: '', unit: 'LS', packages: { [form.package]: {} },
                                        }, form.package, { floor, room }),
                                        name: 'Custom item',
                                        specification: '',
                                    };
                                    setForm((prev) => ({ ...prev, items: [...prev.items, line] }));
                                    setExpanded(line.id);
                                }}>+ Add custom line</button>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                        <select className="form-select" style={{ maxWidth: 200 }} value={filterFloor} onChange={(e) => setFilterFloor(e.target.value)}>
                            <option>All</option>{FLOORS.map((f) => <option key={f}>{f}</option>)}
                        </select>
                        <select className="form-select" style={{ maxWidth: 240 }} value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                            <option>All</option>{categories.map((c) => <option key={c}>{c}</option>)}
                        </select>
                        <span style={{ alignSelf: 'center', color: '#666' }}>{visibleItems.length} lines</span>
                    </div>

                    <div style={{ overflowX: 'auto', background: '#fff', borderRadius: 12 }}>
                        <table className="table table-sm mb-0" style={{ minWidth: 1100 }}>
                            <thead>
                                <tr>
                                    <th>Item</th><th>Floor / Room</th><th>Unit</th><th>Qty</th>
                                    <th>Mat. rate</th><th>Labour</th><th>Other</th><th>Status</th><th>Amount</th><th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibleItems.length === 0 && <tr><td colSpan={10} style={{ padding: 16 }}>Add items from the catalog. Rates stay 0 until you enter them in Master Database or here.</td></tr>}
                                {visibleItems.map((item) => {
                                    const amt = lineAmounts(item);
                                    const open = expanded === item.id;
                                    return (
                                        <Fragment key={item.id}>
                                            <tr style={{ opacity: item.status === 'excluded' || (item.status === 'optional' && !item.optionalSelected) ? 0.55 : 1 }}>
                                                <td>
                                                    <div style={{ fontWeight: 700 }}>{item.name}</div>
                                                    <div style={{ fontSize: 12, color: '#777' }}>{item.category}</div>
                                                </td>
                                                <td>
                                                    <select className="form-select form-select-sm" value={item.floor} onChange={(e) => updateItem(item.id, { floor: e.target.value })}>{FLOORS.map((f) => <option key={f}>{f}</option>)}</select>
                                                    <select className="form-select form-select-sm mt-1" value={item.room} onChange={(e) => updateItem(item.id, { room: e.target.value })}>{ROOMS.map((r) => <option key={r}>{r}</option>)}</select>
                                                </td>
                                                <td><select className="form-select form-select-sm" value={item.unit} onChange={(e) => updateItem(item.id, { unit: e.target.value })}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select></td>
                                                <td style={{ width: 90 }}>{num(item, 'quantity')}</td>
                                                <td style={{ width: 100 }}>{num(item, 'materialRate')}</td>
                                                <td style={{ width: 100 }}>{num(item, 'labourRate')}</td>
                                                <td style={{ width: 90 }}>{num(item, 'otherRate')}</td>
                                                <td>
                                                    <select className="form-select form-select-sm" value={item.status} onChange={(e) => updateItem(item.id, { status: e.target.value })}>
                                                        {ITEM_STATUS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                                                    </select>
                                                    {item.status === 'optional' && (
                                                        <label style={{ fontSize: 12 }}><input type="checkbox" checked={item.optionalSelected} onChange={(e) => updateItem(item.id, { optionalSelected: e.target.checked })} /> Select</label>
                                                    )}
                                                </td>
                                                <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{inr(amt.total)}</td>
                                                <td>
                                                    <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setExpanded(open ? '' : item.id)}>{open ? 'Hide' : 'Details'}</button>
                                                    <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setCalcFor(item.id)}>Qty calc</button>
                                                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setForm((prev) => ({ ...prev, items: prev.items.filter((row) => row.id !== item.id) }))}>×</button>
                                                </td>
                                            </tr>
                                            {open && (
                                                <tr>
                                                    <td colSpan={10} style={{ background: '#faf7ef' }}>
                                                        <div className="row g-2">
                                                            <div className="col-md-6"><label>Specification</label><textarea className="form-control form-control-sm" rows={2} value={item.specification} onChange={(e) => updateItem(item.id, { specification: e.target.value })} /></div>
                                                            <div className="col-md-6"><label>Description</label><textarea className="form-control form-control-sm" rows={2} value={item.description} onChange={(e) => updateItem(item.id, { description: e.target.value })} /></div>
                                                            <div className="col-md-3"><label>Material</label><input className="form-control form-control-sm" value={item.material} onChange={(e) => updateItem(item.id, { material: e.target.value })} list={`${item.id}-mat`} />
                                                                <datalist id={`${item.id}-mat`}>{(item.materials || []).map((m) => <option key={m} value={m} />)}</datalist>
                                                            </div>
                                                            <div className="col-md-3"><label>Brand</label><input className="form-control form-control-sm" value={item.brand} onChange={(e) => updateItem(item.id, { brand: e.target.value })} list={`${item.id}-br`} />
                                                                <datalist id={`${item.id}-br`}>{(item.brands || []).map((m) => <option key={m} value={m} />)}</datalist>
                                                            </div>
                                                            <div className="col-md-2"><label>Model</label><input className="form-control form-control-sm" value={item.model} onChange={(e) => updateItem(item.id, { model: e.target.value })} /></div>
                                                            <div className="col-md-2"><label>Thickness</label><input className="form-control form-control-sm" value={item.thickness} onChange={(e) => updateItem(item.id, { thickness: e.target.value })} /></div>
                                                            <div className="col-md-2"><label>Size</label><input className="form-control form-control-sm" value={item.size} onChange={(e) => updateItem(item.id, { size: e.target.value })} /></div>
                                                            <div className="col-md-2"><label>Line discount</label>{num(item, 'discount')}</div>
                                                            <div className="col-md-2"><label>Wastage %</label>{num(item, 'wastagePercent')}</div>
                                                            <div className="col-md-2 d-flex align-items-end"><label><input type="checkbox" checked={item.wastageEnabled} onChange={(e) => updateItem(item.id, { wastageEnabled: e.target.checked })} /> Apply wastage</label></div>
                                                            <div className="col-md-2"><label>Overhead %</label>{num(item, 'overheadPercent')}</div>
                                                            <div className="col-md-2"><label>Profit %</label>{num(item, 'profitPercent')}</div>
                                                            <div className="col-md-2"><label>Transport</label>{num(item, 'transportation')}</div>
                                                            <div className="col-12" style={{ fontSize: 12, color: '#555' }}>
                                                                Billable qty {amt.billableQty} · Material {inr(amt.materialAmount)} · Labour {inr(amt.labourAmount)} · Internal {inr(amt.internalCost)} · Selling {inr(amt.total)}
                                                                {item.wastageEnabled ? ` · includes ${item.wastagePercent || 0}% wastage` : ''}
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </Fragment>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {tab === 'terms' && (
                <section style={{ background: '#fff', borderRadius: 12, padding: 18, color: '#1a1a1a' }}>
                    <div className="row g-3">
                        {['inclusions', 'exclusions', 'specifications', 'timeline', 'warranty', 'clientResponsibilities', 'additionalConditions', 'priceValidity'].map((key) => (
                            <div className="col-md-6" key={key}>
                                <label style={{ textTransform: 'capitalize', color: '#1a1a1a', fontWeight: 700 }}>{key.replace(/([A-Z])/g, ' $1')}</label>
                                <textarea className="form-control" rows={3} value={form[key]} onChange={(e) => setField(key, e.target.value)} />
                            </div>
                        ))}
                        <div className="col-12"><h5 style={{ color: '#1a1a1a', fontWeight: 800 }}>Payment schedule</h5></div>
                        {(form.paymentSchedule || []).map((row, i) => (
                            <div className="col-12 d-flex gap-2" key={i}>
                                <input className="form-control" value={row.name} onChange={(e) => {
                                    const next = [...form.paymentSchedule];
                                    next[i] = { ...row, name: e.target.value };
                                    setField('paymentSchedule', next);
                                }} />
                                <select className="form-select" style={{ maxWidth: 140 }} value={row.amountType || 'percent'} onChange={(e) => {
                                    const next = [...form.paymentSchedule];
                                    next[i] = { ...row, amountType: e.target.value };
                                    setField('paymentSchedule', next);
                                }}>
                                    <option value="percent">%</option>
                                    <option value="fixed">Fixed</option>
                                </select>
                                <input type="number" className="form-control" style={{ maxWidth: 120 }} value={row.amountType === 'fixed' ? row.amount : row.percent}
                                    onChange={(e) => {
                                        const next = [...form.paymentSchedule];
                                        next[i] = row.amountType === 'fixed' ? { ...row, amount: e.target.value } : { ...row, percent: e.target.value };
                                        setField('paymentSchedule', next);
                                    }} />
                                <div style={{ minWidth: 120, alignSelf: 'center', fontWeight: 700 }}>{inr(totals.payments[i]?.amount || 0)}</div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {tab === 'summary' && (
                <section className="row g-3">
                    <div className="col-md-6">
                        <div style={{ background: '#fff', borderRadius: 12, padding: 16, color: '#1a1a1a' }}>
                            <h5 style={{ color: '#1a1a1a', fontWeight: 800 }}>Category totals</h5>
                            {Object.keys(totals.categoryTotals).length === 0 && <p style={{ color: '#1a1a1a' }}>No included items yet.</p>}
                            {Object.entries(totals.categoryTotals).map(([cat, val]) => (
                                <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #eee', color: '#1a1a1a' }}>
                                    <span style={{ color: '#1a1a1a' }}>{cat}</span><strong style={{ color: '#1a1a1a' }}>{inr(val)}</strong>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div style={{ background: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, color: '#1a1a1a' }}>
                            <h5 style={{ color: '#1a1a1a', fontWeight: 800 }}>Floor totals</h5>
                            {Object.entries(totals.floorTotals).map(([fl, val]) => (
                                <div key={fl} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #eee', color: '#1a1a1a' }}>
                                    <span style={{ color: '#1a1a1a' }}>{fl}</span><strong style={{ color: '#1a1a1a' }}>{inr(val)}</strong>
                                </div>
                            ))}
                        </div>
                        <div className="quote-dark" style={{ background: '#111', borderRadius: 12, padding: 16 }}>
                            <div className="d-flex gap-2 mb-2">
                                <select className="form-select form-select-sm" value={form.discountType} onChange={(e) => setField('discountType', e.target.value)}>
                                    <option value="percent">Discount %</option>
                                    <option value="fixed">Discount ₹</option>
                                </select>
                                <input type="number" className="form-control form-control-sm" value={form.discountValue} onChange={(e) => setField('discountValue', e.target.value)} />
                            </div>
                            <div className="d-flex gap-2 mb-2">
                                <input type="number" className="form-control form-control-sm" placeholder="GST %" value={form.gstPercent} onChange={(e) => setField('gstPercent', e.target.value)} />
                                <input type="number" className="form-control form-control-sm" placeholder="Transport" value={form.transportation} onChange={(e) => setField('transportation', e.target.value)} />
                            </div>
                            <label style={{ fontSize: 13, color: '#fff' }}><input type="checkbox" checked={form.showBreakupOnQuote} onChange={(e) => setField('showBreakupOnQuote', e.target.checked)} /> Show rate breakup on client PDF</label>
                            <div style={{ marginTop: 10, color: '#fff' }}>Subtotal {inr(totals.subtotal)}</div>
                            <div style={{ color: '#fff' }}>Discount {inr(totals.discount)}</div>
                            <div style={{ color: '#fff' }}>GST {inr(totals.gstAmount)}</div>
                            <div className="quote-gold" style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 6 }}>Grand Total {inr(totals.grandTotal)}</div>
                        </div>
                    </div>
                </section>
            )}

            {calcFor && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                    <div style={{ background: '#fff', borderRadius: 12, padding: 20, maxWidth: 480, width: '100%' }}>
                        <h5>Measurement calculator</h5>
                        <select className="form-select mb-2" value={calc.type} onChange={(e) => setCalc({ ...calc, type: e.target.value })}>
                            {MEASURE_TYPES.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
                        </select>
                        <div className="row g-2">
                            {['length', 'width', 'height', 'depth', 'thickness', 'openings'].map((k) => (
                                <div className="col-6" key={k}>
                                    <label style={{ textTransform: 'capitalize' }}>{k === 'openings' ? 'Doors / windows / openings' : k}</label>
                                    <input type="number" className="form-control" value={calc[k]} onChange={(e) => setCalc({ ...calc, [k]: e.target.value })} />
                                </div>
                            ))}
                        </div>
                        <p className="mt-2"><strong>Quantity: {measureQty(calc)}</strong></p>
                        <div className="d-flex gap-2">
                            <button type="button" className="btn" style={{ background: GOLD, fontWeight: 700 }} onClick={applyMeasure}>Transfer to BOQ</button>
                            <button type="button" className="btn btn-outline-dark" onClick={() => setCalcFor(null)}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </QuoteShell>
    );
};

export default QuoteBuilder;
