import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../../utils/adminAuth';
import {
    CAT_ICONS, GOLD, QUOTE_CATEGORIES, TIERS, TIER_RATES, WALL_RATE,
    applyPackageToCategoryLines, calculateVillaQuote, categoryLineItems,
    defaultCategoryWeights, defaultLineSelections, defaultPaymentPercents, defaultShowCategoryWeights, defaultTiers,
    defaultBankDetails, defaultPaymentStages, defaultShowBankFields, emptyExtraPayment, emptyExtraWork, emptyExtraWorkItem, hydratePaymentStages, inferCategoryTier, inr, PAYMENT_STAGES, selectionTitle,
} from '../../../utils/villaQuoteEngine';
import QuoteShell from './QuoteShell';
import VillaQuoteSummary, { ToggleSwitch } from './VillaQuoteSummary';
import NotesEditor from './NotesEditor';
import QuoteLetterhead, { QUOTE_PRINT_CSS } from './QuoteLetterhead';
import { downloadQuoteExcel } from '../../../utils/villaQuoteExport';

const emptyForm = (packageKey = 'premium') => ({
    clientName: '',
    siteLocation: '',
    contactNumber: '',
    email: '',
    notes: '',
    status: 'draft',
    quoteTitle: 'VILLA / RESIDENTIAL QUOTATION',
    builtUpArea: 2000,
    wallLength: 0,
    wallHeight: 5,
    categoryTiers: defaultTiers(packageKey),
    lineSelections: defaultLineSelections(packageKey),
    standardRate: TIER_RATES.standard,
    premiumRate: TIER_RATES.premium,
    luxuryRate: TIER_RATES.luxury,
    wallRate: WALL_RATE,
    linePrices: {},
    customLinePrices: {},
    lineQty: {},
    lineRate: {},
    categoryWeights: defaultCategoryWeights(),
    showCategoryWeights: defaultShowCategoryWeights(),
    paymentPercents: defaultPaymentPercents(),
    extraPayments: [],
    paymentStages: defaultPaymentStages(),
    showPaymentSchedule: true,
    showBankDetails: true,
    bankDetails: defaultBankDetails(),
    showBankFields: defaultShowBankFields(),
    extraWorks: [],
});

const PackagePills = ({ value, onToggle, available, compact }) => (
    <div style={{ display: 'flex', gap: compact ? 4 : 6, flexWrap: 'wrap', alignItems: 'center' }}>
        {TIERS.map((pkg) => {
            const can = !available || Boolean(available[pkg.key]);
            const on = value === pkg.key;
            return (
                <button
                    key={pkg.key}
                    type="button"
                    disabled={!can}
                    onClick={() => can && onToggle(pkg.key)}
                    className={`villa-tier-pill is-${pkg.key}${on ? ' is-on' : ''}`}
                    style={{
                        minWidth: compact ? 72 : 96,
                        border: `${compact ? 1 : 2}px solid ${can ? pkg.color : '#d9d3c6'}`,
                        background: on ? pkg.color : '#fff',
                        color: on ? (pkg.key === 'premium' ? '#111' : '#fff') : (can ? '#1a1a1a' : '#aaa'),
                        fontWeight: 700,
                        fontSize: compact ? 10 : 11,
                        letterSpacing: compact ? '0.03em' : '0.06em',
                        borderRadius: 99,
                        padding: compact ? '5px 8px' : '7px 10px',
                        cursor: can ? 'pointer' : 'not-allowed',
                        opacity: can ? 1 : 0.45,
                    }}
                >
                    {pkg.label}
                </button>
            );
        })}
    </div>
);

const VillaQuoteGenerator = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const startPackage = ['standard', 'premium', 'luxury'].includes(params.get('package'))
        ? params.get('package')
        : 'premium';

    const [form, setForm] = useState(() => emptyForm(startPackage));
    const [quoteNumber, setQuoteNumber] = useState('');
    const [loading, setLoading] = useState(Boolean(id));
    const [saving, setSaving] = useState(false);
    const [previewing, setPreviewing] = useState(false);
    const [openSpec, setOpenSpec] = useState(() => (
        Object.fromEntries(QUOTE_CATEGORIES.map((cat) => [cat.key, true]))
    ));

    const calc = useMemo(() => calculateVillaQuote({
        builtUpArea: form.builtUpArea,
        wallLength: form.wallLength,
        wallHeight: form.wallHeight,
        categoryTiers: form.categoryTiers,
        lineSelections: form.lineSelections,
        packageRates: {
            standard: form.standardRate,
            premium: form.premiumRate,
            luxury: form.luxuryRate,
        },
        wallRate: form.wallRate,
        linePrices: form.linePrices,
        customLinePrices: form.customLinePrices,
        categoryWeights: form.categoryWeights,
        lineQty: form.lineQty,
        lineRate: form.lineRate,
        paymentPercents: form.paymentPercents,
        extraPayments: form.extraPayments,
        paymentStages: form.paymentStages,
        extraWorks: form.extraWorks,
    }), [form.builtUpArea, form.wallLength, form.wallHeight, form.categoryTiers, form.lineSelections, form.standardRate, form.premiumRate, form.luxuryRate, form.wallRate, form.linePrices, form.customLinePrices, form.categoryWeights, form.lineQty, form.lineRate, form.paymentPercents, form.extraPayments, form.paymentStages, form.extraWorks]);

    useEffect(() => {
        if (!id) return undefined;
        let alive = true;
        const load = async () => {
            try {
                const res = await fetch(`/api/villa-quotes/${id}`, { headers: adminAuthHeaders() });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Quotation not found');
                if (!alive) return;
                const quote = data.quote;
                setQuoteNumber(quote.quoteNumber || '');
                setForm({
                    clientName: quote.clientName || '',
                    siteLocation: quote.siteLocation || '',
                    contactNumber: quote.contactNumber || '',
                    email: quote.email || '',
                    notes: quote.notes || '',
                    status: quote.status || 'draft',
                    quoteTitle: quote.quoteTitle || 'VILLA / RESIDENTIAL QUOTATION',
                    builtUpArea: quote.builtUpArea ?? 0,
                    wallLength: quote.wallLength ?? 0,
                    wallHeight: quote.wallHeight ?? 0,
                    categoryTiers: { ...defaultTiers('premium'), ...(quote.categoryTiers || {}) },
                    lineSelections: quote.lineSelections && Object.keys(quote.lineSelections).length
                        ? { ...defaultLineSelections('premium'), ...quote.lineSelections }
                        : defaultLineSelections(quote.basePackage === 'hybrid' ? 'premium' : (quote.basePackage || 'premium')),
                    standardRate: quote.standardRate ?? TIER_RATES.standard,
                    premiumRate: quote.premiumRate ?? TIER_RATES.premium,
                    luxuryRate: quote.luxuryRate ?? TIER_RATES.luxury,
                    wallRate: quote.wallRate ?? WALL_RATE,
                    linePrices: quote.linePrices || {},
                    customLinePrices: quote.customLinePrices || {},
                    lineQty: quote.lineQty || {},
                    lineRate: quote.lineRate || {},
                    categoryWeights: { ...defaultCategoryWeights(), ...(quote.categoryWeights || {}) },
                    showCategoryWeights: { ...defaultShowCategoryWeights(), ...(quote.showCategoryWeights || {}) },
                    paymentPercents: Array.isArray(quote.paymentPercents) && quote.paymentPercents.length
                        ? PAYMENT_STAGES.map((stage, index) => quote.paymentPercents[index] ?? stage.percent)
                        : (Array.isArray(quote.payments) && quote.payments.length
                            ? PAYMENT_STAGES.map((stage, index) => quote.payments[index]?.percent ?? stage.percent)
                            : defaultPaymentPercents()),
                    extraPayments: Array.isArray(quote.extraPayments) ? quote.extraPayments : [],
                    paymentStages: hydratePaymentStages(quote),
                    showPaymentSchedule: quote.showPaymentSchedule !== false,
                    showBankDetails: quote.showBankDetails !== false,
                    bankDetails: { ...defaultBankDetails(), ...(quote.bankDetails || {}) },
                    showBankFields: { ...defaultShowBankFields(), ...(quote.showBankFields || {}) },
                    extraWorks: Array.isArray(quote.extraWorks) ? quote.extraWorks : [],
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

    const setCategoryWeight = (key, value) => {
        setForm((prev) => ({
            ...prev,
            categoryWeights: { ...prev.categoryWeights, [key]: value },
        }));
    };

    const setShowCategoryWeight = (key, value) => {
        setForm((prev) => ({
            ...prev,
            showCategoryWeights: { ...prev.showCategoryWeights, [key]: value },
        }));
    };

    const addExtraPayment = () => {
        setForm((prev) => ({
            ...prev,
            paymentStages: [...(prev.paymentStages || defaultPaymentStages()), emptyExtraPayment()],
        }));
    };

    const updatePaymentStage = (id, patch) => {
        setForm((prev) => ({
            ...prev,
            paymentStages: (prev.paymentStages || defaultPaymentStages()).map((row) => (
                row.id === id ? { ...row, ...patch } : row
            )),
        }));
    };

    const removePaymentStage = (id) => {
        setForm((prev) => ({
            ...prev,
            paymentStages: (prev.paymentStages || []).filter((row) => row.id !== id),
        }));
    };

    const resetPaymentStages = () => {
        setForm((prev) => ({
            ...prev,
            paymentStages: [
                ...defaultPaymentStages(),
                ...(prev.paymentStages || []).filter((row) => row.extra),
            ],
        }));
    };

    const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

    const setBankDetail = (key, value) => {
        setForm((prev) => ({
            ...prev,
            bankDetails: { ...defaultBankDetails(), ...(prev.bankDetails || {}), [key]: value },
        }));
    };

    const setShowBankField = (key, value) => {
        setForm((prev) => ({
            ...prev,
            showBankFields: { ...defaultShowBankFields(), ...(prev.showBankFields || {}), [key]: value },
        }));
    };

    const applyPackage = (packageKey) => {
        setForm((prev) => ({
            ...prev,
            categoryTiers: defaultTiers(packageKey),
            lineSelections: defaultLineSelections(packageKey),
        }));
        toast.success(`${selectionTitle(packageKey)} applied to all categories and inclusions`);
    };

    const applyCategoryPackage = (cat, packageKey) => {
        setForm((prev) => {
            const current = inferCategoryTier(cat.catalog, prev.lineSelections);
            const nextKey = current === packageKey ? 'off' : packageKey;
            const lineSelections = applyPackageToCategoryLines(cat.catalog, nextKey, prev.lineSelections);
            return {
                ...prev,
                lineSelections,
                categoryTiers: {
                    ...prev.categoryTiers,
                    [cat.key]: inferCategoryTier(cat.catalog, lineSelections),
                },
            };
        });
    };

    const setCategoryIncluded = (cat, included) => {
        setForm((prev) => {
            const lineSelections = applyPackageToCategoryLines(cat.catalog, included ? 'premium' : 'off', prev.lineSelections);
            return {
                ...prev,
                lineSelections,
                categoryTiers: {
                    ...prev.categoryTiers,
                    [cat.key]: inferCategoryTier(cat.catalog, lineSelections),
                },
            };
        });
    };

    const setItemIncluded = (cat, item, included) => {
        setForm((prev) => {
            const current = prev.lineSelections?.[item.id] || 'off';
            const catTier = inferCategoryTier(cat.catalog, prev.lineSelections);
            const prefer = (['premium', 'standard', 'luxury'].includes(catTier) && item[catTier])
                ? catTier
                : (['premium', 'standard', 'luxury'].find((key) => item[key]) || 'off');
            const nextTier = included ? (current !== 'off' ? current : prefer) : 'off';
            const lineSelections = { ...prev.lineSelections, [item.id]: nextTier };
            return {
                ...prev,
                lineSelections,
                categoryTiers: {
                    ...prev.categoryTiers,
                    [cat.key]: inferCategoryTier(cat.catalog, lineSelections),
                },
            };
        });
    };

    const addExtraWork = () => {
        const section = emptyExtraWork();
        setForm((prev) => ({ ...prev, extraWorks: [...(prev.extraWorks || []), section] }));
        setOpenSpec((prev) => ({ ...prev, [section.id]: true }));
    };

    const updateExtraWork = (id, patch) => {
        setForm((prev) => ({
            ...prev,
            extraWorks: (prev.extraWorks || []).map((row) => (row.id === id ? { ...row, ...patch } : row)),
        }));
    };

    const removeExtraWork = (id) => {
        setForm((prev) => ({
            ...prev,
            extraWorks: (prev.extraWorks || []).filter((row) => row.id !== id),
        }));
    };

    const addExtraWorkItem = (sectionId) => {
        setForm((prev) => ({
            ...prev,
            extraWorks: (prev.extraWorks || []).map((row) => (
                row.id === sectionId ? { ...row, items: [...(row.items || []), emptyExtraWorkItem()] } : row
            )),
        }));
    };

    const updateExtraWorkItem = (sectionId, itemId, patch) => {
        setForm((prev) => ({
            ...prev,
            extraWorks: (prev.extraWorks || []).map((row) => (
                row.id === sectionId
                    ? { ...row, items: (row.items || []).map((item) => (item.id === itemId ? { ...item, ...patch } : item)) }
                    : row
            )),
        }));
    };

    const removeExtraWorkItem = (sectionId, itemId) => {
        setForm((prev) => ({
            ...prev,
            extraWorks: (prev.extraWorks || []).map((row) => (
                row.id === sectionId
                    ? { ...row, items: (row.items || []).filter((item) => item.id !== itemId) }
                    : row
            )),
        }));
    };

    const setLineTier = (cat, itemId, packageKey) => {
        setForm((prev) => {
            const current = prev.lineSelections?.[itemId] || 'off';
            const nextTier = current === packageKey ? 'off' : packageKey;
            const lineSelections = { ...prev.lineSelections, [itemId]: nextTier };
            return {
                ...prev,
                lineSelections,
                categoryTiers: {
                    ...prev.categoryTiers,
                    [cat.key]: inferCategoryTier(cat.catalog, lineSelections),
                },
            };
        });
    };

    const setLineMeasure = (itemId, field, value, autoQty = 1, autoRate = 0) => {
        setForm((prev) => {
            const already = Boolean(prev.customLinePrices?.[itemId]);
            const qty = field === 'qty' ? value : (already ? prev.lineQty?.[itemId] : autoQty);
            const rate = field === 'rate' ? value : (already ? prev.lineRate?.[itemId] : autoRate);
            const amount = (Number(qty) || 0) * (Number(rate) || 0);
            return {
                ...prev,
                customLinePrices: { ...prev.customLinePrices, [itemId]: true },
                lineQty: { ...prev.lineQty, [itemId]: qty },
                lineRate: { ...prev.lineRate, [itemId]: rate },
                linePrices: { ...prev.linePrices, [itemId]: amount },
            };
        });
    };

    const resetLinePrice = (itemId) => {
        setForm((prev) => {
            const linePrices = { ...prev.linePrices };
            const customLinePrices = { ...prev.customLinePrices };
            const lineQty = { ...prev.lineQty };
            const lineRate = { ...prev.lineRate };
            delete linePrices[itemId];
            delete customLinePrices[itemId];
            delete lineQty[itemId];
            delete lineRate[itemId];
            return { ...prev, linePrices, customLinePrices, lineQty, lineRate };
        });
    };

    const payload = () => ({
        ...form,
        basePackage: calc.selection,
        categoryTiers: calc.categoryTiers,
        lineSelections: calc.lineSelections,
        standardRate: calc.packageRates.standard,
        premiumRate: calc.packageRates.premium,
        luxuryRate: calc.packageRates.luxury,
        wallRate: calc.wallRate,
        effectiveRate: calc.effectiveRate,
        constructionCost: calc.constructionCost,
        wallArea: calc.wallArea,
        wallCost: calc.wallCost,
        grandTotal: calc.grandTotal,
        breakdown: calc.breakdown,
        payments: calc.payments,
        paymentStages: form.paymentStages,
        extraPayments: (form.paymentStages || []).filter((row) => row.extra),
        paymentPercents: (form.paymentStages || []).filter((row) => !row.extra).map((row) => row.percent),
    });

    const handleSave = async (thenPrint = false) => {
        if (!form.clientName.trim()) return toast.warn('Enter the client name first');
        setSaving(true);
        try {
            const url = id ? `/api/villa-quotes/${id}` : '/api/villa-quotes/';
            const res = await fetch(url, {
                method: id ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify(payload()),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Save failed');
            toast.success(thenPrint ? 'Quotation ready to export' : 'Quotation saved');
            const saved = data.quote;
            setQuoteNumber(saved.quoteNumber || '');
            if (thenPrint && saved?._id) {
                navigate(`/admin/quotes/${saved._id}/print`);
                return;
            }
            if (!id && saved?._id) navigate(`/admin/quotes/${saved._id}`, { replace: true });
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <QuoteShell title="Villa / Residential Quotation"><p>Loading quotation…</p></QuoteShell>;
    }

    return (
        <QuoteShell
            title="Villa / Residential Quotation"
            subtitle="Standard · Premium · Luxury — mix categories, live totals, printable BOQ summary"
            actions={(
                <>
                    <button type="button" className="btn btn-sm btn-outline-light" disabled={saving} onClick={() => handleSave(false)}>
                        {saving ? 'Saving…' : 'Save'}
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-light" disabled={saving} onClick={async () => {
                        try {
                            await downloadQuoteExcel({ ...form, quoteNumber }, calc);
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
                    <button type="button" className="btn btn-sm" style={{ background: GOLD, fontWeight: 800 }} disabled={saving} onClick={() => handleSave(true)}>
                        Save &amp; Export
                    </button>
                    {id && (
                        <Link to={`/admin/quotes/${id}/print`} className="btn btn-sm btn-outline-light">Excel / PDF / Image</Link>
                    )}
                    <button
                        type="button"
                        className="btn btn-sm btn-outline-light"
                        onClick={() => {
                            if (id) {
                                navigate(`/admin/boq/new?fromQuote=${id}`);
                                return;
                            }
                            navigate('/admin/boq/new', { state: { villaQuote: { ...payload(), quoteNumber } } });
                        }}
                    >
                        Create BOQ
                    </button>
                </>
            )}
        >
            <style>{`
                @media print {
                    nav.navbar, .footer, a[title="Chat with us on WhatsApp"],
                    .villa-no-print, .quote-app > .container > div:first-child,
                    .quote-app > .container > div:nth-child(2) { display: none !important; }
                    .villa-print-only { display: block !important; }
                    body { background: #fff !important; }
                }
                .villa-print-only { display: none; }
                @media (max-width: 992px) {
                    .villa-layout { grid-template-columns: 1fr !important; }
                    .villa-layout > div:last-child { position: static !important; }
                }
                @media (max-width: 700px) {
                    .villa-packages { grid-template-columns: 1fr !important; }
                    .villa-measure { grid-template-columns: 1fr !important; }
                }
                .villa-packages {
                    align-items: start;
                }
                .villa-packages::before,
                .villa-packages::after {
                    display: none !important;
                    content: none !important;
                }
                .villa-item-price .form-control {
                    font-size: 11px;
                    font-weight: 600;
                    padding: 2px 6px;
                    height: 26px;
                    min-height: 26px;
                    line-height: 1.2;
                }
            `}</style>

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
                <div className="quote-print-stage villa-no-print" style={{ padding: '0 0 32px' }}>
                    <style>{QUOTE_PRINT_CSS}</style>
                    <div className="quote-sheet">
                        <table className="quote-print-table">
                            <thead>
                                <tr>
                                    <th>
                                        <QuoteLetterhead
                                            docTitle={form.quoteTitle || 'VILLA / RESIDENTIAL QUOTATION'}
                                            quoteNumber={quoteNumber}
                                            quoteDate={new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            meta={[
                                                '+91 7676751561',
                                                'aveconstructionandinteriors@gmail.com',
                                            ]}
                                        />
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>
                                        <VillaQuoteSummary
                                            calc={calc}
                                            clientName={form.clientName}
                                            siteLocation={form.siteLocation}
                                            contactNumber={form.contactNumber}
                                            email={form.email}
                                            quoteNumber={quoteNumber}
                                            quoteTitle={form.quoteTitle}
                                            quoteDate={new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            notes={form.notes}
                                            showPaymentSchedule={form.showPaymentSchedule !== false}
                                            showBankDetails={form.showBankDetails !== false}
                                            bankDetails={form.bankDetails}
                                            showBankFields={form.showBankFields}
                                            showCategoryWeights={form.showCategoryWeights}
                                            printMode
                                        />
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <div className="villa-print-only" style={{ marginBottom: 24 }}>
                <VillaQuoteSummary
                    calc={calc}
                    clientName={form.clientName}
                    siteLocation={form.siteLocation}
                    contactNumber={form.contactNumber}
                    email={form.email}
                    quoteNumber={quoteNumber}
                    quoteTitle={form.quoteTitle}
                    quoteDate={new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    notes={form.notes}
                    showPaymentSchedule={form.showPaymentSchedule !== false}
                    showBankDetails={form.showBankDetails !== false}
                    bankDetails={form.bankDetails}
                    showBankFields={form.showBankFields}
                    printMode
                />
            </div>

            {!previewing && (
            <div className="villa-no-print villa-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(320px, 0.9fr)', gap: 18, alignItems: 'start' }}>
                <div>
                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16, marginBottom: 16 }}>
                        <div style={{ fontWeight: 800, letterSpacing: '0.08em', fontSize: 12, marginBottom: 12 }}>CLIENT &amp; SITE</div>
                        <div className="row g-2">
                            <div className="col-12">
                                <label>Quotation title (print / PDF)</label>
                                <input
                                    className="form-control"
                                    value={form.quoteTitle}
                                    onChange={(e) => setField('quoteTitle', e.target.value)}
                                    placeholder="VILLA / RESIDENTIAL QUOTATION"
                                />
                            </div>
                            <div className="col-md-6">
                                <label>Client name</label>
                                <input className="form-control" value={form.clientName} onChange={(e) => setField('clientName', e.target.value)} />
                            </div>
                            <div className="col-md-6">
                                <label>Site location</label>
                                <input className="form-control" value={form.siteLocation} onChange={(e) => setField('siteLocation', e.target.value)} />
                            </div>
                            <div className="col-md-4">
                                <label>Contact</label>
                                <input className="form-control" value={form.contactNumber} onChange={(e) => setField('contactNumber', e.target.value)} />
                            </div>
                            <div className="col-md-5">
                                <label>Email</label>
                                <input className="form-control" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} />
                            </div>
                            <div className="col-md-3">
                                <label>Status</label>
                                <select className="form-select" value={form.status} onChange={(e) => setField('status', e.target.value)}>
                                    <option value="draft">Draft</option>
                                    <option value="sent">Sent</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16, marginBottom: 16 }}>
                        <div style={{ fontWeight: 800, letterSpacing: '0.08em', fontSize: 12, marginBottom: 12 }}>PROJECT MEASUREMENTS</div>
                        <div className="villa-measure" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, alignItems: 'end' }}>
                            <div>
                                <label style={{ display: 'block', minHeight: 40, lineHeight: 1.3 }}>Built-up area (sq. ft.)</label>
                                <input
                                    className="form-control"
                                    type="number"
                                    min="0"
                                    value={form.builtUpArea}
                                    onChange={(e) => setField('builtUpArea', e.target.value)}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', minHeight: 40, lineHeight: 1.3 }}>Compound wall running length (Rft)</label>
                                <input
                                    className="form-control"
                                    type="number"
                                    min="0"
                                    value={form.wallLength}
                                    onChange={(e) => setField('wallLength', e.target.value)}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', minHeight: 40, lineHeight: 1.3 }}>Compound wall height (ft)</label>
                                <input
                                    className="form-control"
                                    type="number"
                                    min="0"
                                    value={form.wallHeight}
                                    onChange={(e) => setField('wallHeight', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16, marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
                            <div style={{ fontWeight: 800, letterSpacing: '0.08em', fontSize: 12 }}>PACKAGE &amp; COMPOUND WALL RATES (₹ / sq. ft.)</div>
                            <button
                                type="button"
                                onClick={() => setForm((prev) => ({
                                    ...prev,
                                    standardRate: TIER_RATES.standard,
                                    premiumRate: TIER_RATES.premium,
                                    luxuryRate: TIER_RATES.luxury,
                                    wallRate: WALL_RATE,
                                }))}
                                style={{
                                    border: '1px solid #cfc6b0', background: '#fff', borderRadius: 99,
                                    padding: '6px 12px', fontWeight: 700, fontSize: 12, cursor: 'pointer',
                                }}
                            >
                                Reset default rates
                            </button>
                        </div>
                        <div className="row g-2">
                            <div className="col-md-3">
                                <label>Standard package</label>
                                <input
                                    className="form-control"
                                    type="number"
                                    min="0"
                                    value={form.standardRate}
                                    onChange={(e) => setField('standardRate', e.target.value)}
                                />
                            </div>
                            <div className="col-md-3">
                                <label>Premium package</label>
                                <input
                                    className="form-control"
                                    type="number"
                                    min="0"
                                    value={form.premiumRate}
                                    onChange={(e) => setField('premiumRate', e.target.value)}
                                />
                            </div>
                            <div className="col-md-3">
                                <label>Luxury package</label>
                                <input
                                    className="form-control"
                                    type="number"
                                    min="0"
                                    value={form.luxuryRate}
                                    onChange={(e) => setField('luxuryRate', e.target.value)}
                                />
                            </div>
                            <div className="col-md-3">
                                <label>Compound wall</label>
                                <input
                                    className="form-control"
                                    type="number"
                                    min="0"
                                    value={form.wallRate}
                                    onChange={(e) => setField('wallRate', e.target.value)}
                                />
                            </div>
                        </div>
                        <p style={{ margin: '10px 0 0', fontSize: 13, color: '#555' }}>
                            Edit these rates for this quotation. Totals update instantly. Construction = built-up area × blended package rate. Compound wall = length × height × rate.
                        </p>
                    </div>

                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16, marginBottom: 16 }}>
                        <div style={{ fontWeight: 800, letterSpacing: '0.08em', fontSize: 12, marginBottom: 6 }}>BASE PACKAGE</div>
                        <p style={{ fontSize: 13, color: '#555', marginBottom: 12 }}>
                            Choose a full package, then include or exclude any subcategory. Click an active Standard / Premium / Luxury button again to deselect it. Totals update instantly.
                        </p>
                        <div className="villa-packages" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, alignItems: 'start' }}>
                            {TIERS.map((pkg) => {
                                const on = calc.selection === pkg.key;
                                return (
                                    <button
                                        key={pkg.key}
                                        type="button"
                                        className={`villa-package-card is-${pkg.key}${on ? ' is-on' : ''}`}
                                        onClick={() => applyPackage(pkg.key)}
                                        style={{
                                            background: on ? pkg.color : '#fff',
                                            color: on ? (pkg.key === 'premium' ? '#111' : '#fff') : '#1a1a1a',
                                            border: `2px solid ${pkg.color}`,
                                            borderRadius: 12,
                                            padding: '14px 10px',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            boxShadow: on ? `0 8px 22px ${pkg.color}44` : 'none',
                                            width: '100%',
                                        }}
                                    >
                                        <div style={{ letterSpacing: '0.08em' }}>{pkg.label}</div>
                                        <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4, opacity: 0.92 }}>
                                            {inr(form[`${pkg.key}Rate`])} / sq.ft
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        {calc.selection === 'hybrid' && (
                            <div className="quote-dark quote-gold" style={{
                                marginTop: 12, padding: '8px 12px', borderRadius: 8,
                                background: '#111', color: GOLD, fontWeight: 700, fontSize: 13,
                            }}>
                                Hybrid selection — categories mixed across tiers. Effective rate {inr(calc.effectiveRate)} / sq. ft.
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {QUOTE_CATEGORIES.map((cat, index) => {
                            const items = categoryLineItems(cat.catalog);
                            const catTier = inferCategoryTier(cat.catalog, form.lineSelections);
                            const row = calc.breakdown.find((entry) => entry.key === cat.key);
                            const open = openSpec[cat.key];
                            return (
                                <div key={cat.key} style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 14 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                                        <div>
                                            <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <input
                                                    type="checkbox"
                                                    checked={catTier !== 'off'}
                                                    onChange={(e) => setCategoryIncluded(cat, e.target.checked)}
                                                    title={catTier !== 'off' ? 'Deselect all items' : 'Select all items'}
                                                    style={{ width: 14, height: 14, margin: 0, flex: '0 0 14px', accentColor: '#111' }}
                                                />
                                                <span>{CAT_ICONS[cat.key]} {index + 1}. {cat.name}</span>
                                            </div>
                                            <div style={{ fontSize: 12, color: '#666', marginTop: 6, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                                <span>Weight</span>
                                                {(form.showCategoryWeights?.[cat.key] !== false) && (
                                                    <>
                                                        <input
                                                            className="form-control"
                                                            type="number"
                                                            min="0"
                                                            max="100"
                                                            step="0.1"
                                                            value={form.categoryWeights?.[cat.key] ?? Math.round(cat.weight * 100)}
                                                            onChange={(e) => setCategoryWeight(cat.key, e.target.value)}
                                                            style={{ width: 72, fontWeight: 800, padding: '4px 8px' }}
                                                        />
                                                        <span>%</span>
                                                    </>
                                                )}
                                                <ToggleSwitch
                                                    on={form.showCategoryWeights?.[cat.key] !== false}
                                                    onChange={(value) => setShowCategoryWeight(cat.key, value)}
                                                />
                                                <span>· {row?.includedCount || 0}/{items.length} selected · {inr(row?.amount || 0)}</span>
                                                {catTier === 'off' ? <span>· not included</span> : catTier === 'hybrid' ? <span>· mixed packages</span> : null}
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                                            <PackagePills
                                                value={catTier}
                                                onToggle={(pkgKey) => applyCategoryPackage(cat, pkgKey)}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setOpenSpec((prev) => ({ ...prev, [cat.key]: !prev[cat.key] }))}
                                                style={{
                                                    border: '1px solid #eadfb8', background: '#fff', borderRadius: 99,
                                                    padding: '6px 12px', fontWeight: 700, fontSize: 12, cursor: 'pointer',
                                                }}
                                            >
                                                {open ? 'Hide items' : 'Show items'}
                                            </button>
                                        </div>
                                    </div>

                                    {open && (
                                        <div style={{ marginTop: 12 }}>
                                            <p style={{ margin: '0 0 8px', fontSize: 12, color: '#777' }}>
                                                Quantity × Rate = Price. Edit quantity and rate; price updates automatically. Auto restores the calculated share.
                                            </p>
                                            {items.map((item, specIndex) => {
                                                const selected = form.lineSelections?.[item.id] || 'off';
                                                const text = selected !== 'off' ? item[selected] : (item.premium || item.standard || item.luxury);
                                                const priced = (row?.included || []).find((entry) => entry.id === item.id);
                                                const isCustom = Boolean(form.customLinePrices?.[item.id]);
                                                const off = selected === 'off';
                                                const qtyValue = off ? '' : (isCustom ? (form.lineQty?.[item.id] ?? '') : (priced?.qty ?? 1));
                                                const rateValue = off ? '' : (isCustom ? (form.lineRate?.[item.id] ?? '') : (priced?.itemRate ?? ''));
                                                const autoQty = priced?.qty || 1;
                                                const autoRate = priced?.autoAmount || 0;
                                                return (
                                                    <div
                                                        key={item.id}
                                                        style={{
                                                            borderTop: specIndex === 0 ? '1px solid #eadfb8' : undefined,
                                                            borderBottom: '1px solid #f0ead8',
                                                            padding: '10px 0',
                                                            opacity: off ? 0.55 : 1,
                                                        }}
                                                    >
                                                        <div style={{ fontSize: 16, lineHeight: 1.5, marginBottom: 8, color: off ? '#777' : '#111', fontWeight: 400, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                                                            <input
                                                                type="checkbox"
                                                                checked={!off}
                                                                onChange={(e) => setItemIncluded(cat, item, e.target.checked)}
                                                                style={{ width: 14, height: 14, marginTop: 4, flex: '0 0 14px', accentColor: '#111' }}
                                                            />
                                                            <span>{off ? `Not included. ${text}` : text}</span>
                                                        </div>
                                                        <div className="villa-item-price" style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                                                            <PackagePills
                                                                compact
                                                                value={selected}
                                                                available={{
                                                                    standard: Boolean(item.standard),
                                                                    premium: Boolean(item.premium),
                                                                    luxury: Boolean(item.luxury),
                                                                }}
                                                                onToggle={(pkgKey) => setLineTier(cat, item.id, pkgKey)}
                                                            />
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', fontSize: 11, color: '#555' }}>
                                                                <label style={{ margin: 0, fontSize: 9, letterSpacing: '0.05em', fontWeight: 700 }}>QUANTITY</label>
                                                                <input
                                                                    className="form-control"
                                                                    type="number"
                                                                    min="0"
                                                                    step="0.01"
                                                                    disabled={off}
                                                                    value={qtyValue}
                                                                    onChange={(e) => setLineMeasure(item.id, 'qty', e.target.value, autoQty, autoRate)}
                                                                    style={{ width: 56 }}
                                                                />
                                                                <span style={{ fontWeight: 700, fontSize: 11 }}>×</span>
                                                                <label style={{ margin: 0, fontSize: 9, letterSpacing: '0.05em', fontWeight: 700 }}>RATE (₹)</label>
                                                                <input
                                                                    className="form-control"
                                                                    type="number"
                                                                    min="0"
                                                                    step="0.01"
                                                                    disabled={off}
                                                                    value={rateValue}
                                                                    onChange={(e) => setLineMeasure(item.id, 'rate', e.target.value, autoQty, autoRate)}
                                                                    style={{ width: 78 }}
                                                                />
                                                                <span style={{ fontWeight: 700, fontSize: 11 }}>=</span>
                                                                <label style={{ margin: 0, fontSize: 9, letterSpacing: '0.05em', fontWeight: 700 }}>PRICE (₹)</label>
                                                                <div style={{
                                                                    minWidth: 88, fontWeight: 700, fontSize: 11, padding: '3px 7px',
                                                                    background: '#f7f4ea', border: '1px solid #eadfb8', borderRadius: 4,
                                                                    lineHeight: 1.2,
                                                                }}>
                                                                    {off ? '—' : inr(priced?.amount || 0)}
                                                                </div>
                                                                {isCustom && !off && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => resetLinePrice(item.id)}
                                                                        style={{
                                                                            border: '1px solid #cfc6b0', background: '#fff',
                                                                            borderRadius: 99, padding: '2px 8px', fontSize: 9,
                                                                            fontWeight: 700, cursor: 'pointer',
                                                                        }}
                                                                    >
                                                                        Auto
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}

                                            <div style={{
                                                marginTop: 12, paddingTop: 12, borderTop: '1px solid #eadfb8',
                                                display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center',
                                            }}>
                                                <div>
                                                    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', color: '#6b6558', marginBottom: 8 }}>
                                                        APPLY TO ALL ITEMS IN THIS CATEGORY
                                                    </div>
                                                    <PackagePills
                                                        value={catTier}
                                                        onToggle={(pkgKey) => applyCategoryPackage(cat, pkgKey)}
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => applyCategoryPackage(cat, catTier === 'off' ? 'premium' : 'off')}
                                                    style={{
                                                        border: '1px solid #cfc6b0', background: catTier === 'off' ? GOLD : '#fff',
                                                        color: '#111', fontWeight: 800, fontSize: 12, borderRadius: 99,
                                                        padding: '8px 14px', cursor: 'pointer',
                                                    }}
                                                >
                                                    {catTier === 'off' ? 'Include category' : 'Deselect all'}
                                                </button>
                                            </div>
                                            <p style={{ margin: '8px 0 0', fontSize: 12, color: '#777' }}>
                                                Click the same package again to deselect. Disabled buttons mean that item is not offered in that package.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {(form.extraWorks || []).map((section, extraIndex) => {
                        const row = calc.breakdown.find((entry) => entry.key === section.id);
                        const open = openSpec[section.id] !== false;
                        return (
                            <div key={section.id} style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 14, marginTop: 10 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 220 }}>
                                        <span style={{ fontWeight: 800 }}>{QUOTE_CATEGORIES.length + extraIndex + 1}.</span>
                                        <input
                                            className="form-control"
                                            value={section.title}
                                            onChange={(e) => updateExtraWork(section.id, { title: e.target.value })}
                                            placeholder="Other / Extra work"
                                            style={{ fontWeight: 400, maxWidth: 360 }}
                                        />
                                        <span style={{ fontSize: 12, color: '#666' }}>{inr(row?.amount || 0)}</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                        <button
                                            type="button"
                                            onClick={() => setOpenSpec((prev) => ({ ...prev, [section.id]: !open }))}
                                            style={{
                                                border: '1px solid #eadfb8', background: '#fff', borderRadius: 99,
                                                padding: '6px 12px', fontWeight: 500, fontSize: 12, cursor: 'pointer',
                                            }}
                                        >
                                            {open ? 'Hide items' : 'Show items'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => removeExtraWork(section.id)}
                                            style={{
                                                border: '1px solid #cfc6b0', background: '#fff', borderRadius: 99,
                                                padding: '6px 12px', fontWeight: 500, fontSize: 12, cursor: 'pointer',
                                            }}
                                        >
                                            Remove section
                                        </button>
                                    </div>
                                </div>
                                {open && (
                                    <div style={{ marginTop: 12 }}>
                                        {(section.items || []).map((item) => (
                                            <div key={item.id} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
                                                <input
                                                    className="form-control"
                                                    value={item.text}
                                                    onChange={(e) => updateExtraWorkItem(section.id, item.id, { text: e.target.value })}
                                                    placeholder="Work description"
                                                    style={{ flex: '1 1 220px', fontWeight: 400 }}
                                                />
                                                <input
                                                    className="form-control"
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={item.qty}
                                                    onChange={(e) => updateExtraWorkItem(section.id, item.id, { qty: e.target.value })}
                                                    style={{ width: 72, fontWeight: 400 }}
                                                    title="Quantity"
                                                />
                                                <input
                                                    className="form-control"
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={item.rate}
                                                    onChange={(e) => updateExtraWorkItem(section.id, item.id, { rate: e.target.value })}
                                                    style={{ width: 100, fontWeight: 400 }}
                                                    title="Rate"
                                                />
                                                <span style={{ minWidth: 80, fontSize: 13 }}>{inr((Number(item.qty) || 0) * (Number(item.rate) || 0))}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => removeExtraWorkItem(section.id, item.id)}
                                                    style={{
                                                        border: '1px solid #c8a96e', background: '#c8a96e', color: '#111',
                                                        borderRadius: 99, padding: '4px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer',
                                                    }}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={() => addExtraWorkItem(section.id)}
                                            style={{
                                                border: '1px solid #c8a96e', background: '#c8a96e', color: '#111',
                                                borderRadius: 8, padding: '7px 12px', fontWeight: 600, fontSize: 12, cursor: 'pointer',
                                            }}
                                        >
                                            + Add item
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    <button
                        type="button"
                        onClick={addExtraWork}
                        style={{
                            marginTop: 10,
                            width: '100%',
                            border: '1px solid #c8a96e',
                            background: '#c8a96e',
                            color: '#111',
                            borderRadius: 12,
                            padding: '12px 14px',
                            fontWeight: 600,
                            fontSize: 13,
                            cursor: 'pointer',
                        }}
                    >
                        + Add other / extra work section
                    </button>

                    <div style={{ background: '#fff', border: '1px solid #eadfb8', borderRadius: 14, padding: 16, marginTop: 16 }}>
                        <label style={{ fontWeight: 800, marginBottom: 8, display: 'block' }}>Internal notes</label>
                        <NotesEditor value={form.notes} onChange={(html) => setField('notes', html)} />
                    </div>
                </div>

                <div style={{ position: 'sticky', top: 16 }}>
                    <div className="quote-dark" style={{
                        background: '#111', color: '#fff', borderRadius: 14, padding: 16, marginBottom: 12,
                        borderBottom: `3px solid ${GOLD}`,
                    }}>
                        <div className="quote-gold" style={{ color: GOLD, letterSpacing: '0.14em', fontSize: 11, fontWeight: 800 }}>LIVE TOTALS</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: 4 }}>{selectionTitle(calc.selection)}</div>
                        <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
                            Effective {inr(calc.effectiveRate)} / sq. ft. · {Number(form.builtUpArea || 0).toLocaleString('en-IN')} sq. ft.
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, fontSize: 14 }}>
                            <span>Construction</span><strong>{inr(calc.constructionCost)}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 14 }}>
                            <span>Compound wall</span><strong>{inr(calc.wallCost)}</strong>
                        </div>
                        <div style={{ borderTop: '1px solid #333', marginTop: 12, paddingTop: 12, display: 'flex', justifyContent: 'space-between' }}>
                            <span className="quote-gold" style={{ color: GOLD, fontWeight: 800 }}>Grand total</span>
                            <span className="quote-gold" style={{ color: GOLD, fontWeight: 800, fontSize: '1.35rem' }}>{inr(calc.grandTotal)}</span>
                        </div>
                    </div>
                    <VillaQuoteSummary
                        calc={calc}
                        clientName={form.clientName}
                        siteLocation={form.siteLocation}
                        quoteNumber={quoteNumber}
                        quoteTitle={form.quoteTitle}
                        quoteDate={new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        notes={form.notes}
                        paymentStages={form.paymentStages}
                        showCategoryWeights={form.showCategoryWeights}
                        showPaymentSchedule={form.showPaymentSchedule !== false}
                        onShowPaymentScheduleChange={(value) => setField('showPaymentSchedule', value)}
                        showBankDetails={form.showBankDetails !== false}
                        onShowBankDetailsChange={(value) => setField('showBankDetails', value)}
                        bankDetails={form.bankDetails}
                        onBankDetailChange={setBankDetail}
                        showBankFields={form.showBankFields}
                        onShowBankFieldChange={setShowBankField}
                        onAddExtraPayment={addExtraPayment}
                        onUpdatePaymentStage={updatePaymentStage}
                        onRemovePaymentStage={removePaymentStage}
                        onResetPayments={resetPaymentStages}
                    />
                </div>
            </div>
            )}
        </QuoteShell>
    );
};

export default VillaQuoteGenerator;
