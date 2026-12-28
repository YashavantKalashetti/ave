import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../../utils/adminAuth';
import { GOLD, inr, isBillable, lineAmounts, packageLabel, totalsFromQuote } from '../../../utils/quoteCalc';
import QuoteLetterhead, { QUOTE_PRINT_CSS, QuotePageGutter, usePrintPageChrome } from './QuoteLetterhead';

const ACTION_GOLD = '#c8a96e';
const actionBtn = { background: ACTION_GOLD, color: '#111', borderColor: ACTION_GOLD, fontWeight: 600 };

const fmt = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const QuotePrint = () => {
    const { id } = useParams();
    usePrintPageChrome();
    const [quote, setQuote] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                const qRes = await fetch(`/api/quotes/${id}`, { headers: adminAuthHeaders() });
                const qData = await qRes.json();
                if (!qRes.ok) throw new Error(qData.error || 'Quotation not found');
                setQuote(qData.quote);
            } catch (err) {
                toast.error(err.message);
            }
        };
        load();
    }, [id]);

    const totals = useMemo(() => (quote ? totalsFromQuote(quote) : null), [quote]);
    const rows = (quote?.items || []).filter(isBillable);

    const share = async () => {
        const url = window.location.href;
        const text = `AVE Construction quotation ${quote.quoteNumber} — ${quote.clientName} — ${inr(quote.grandTotal)}\n${url}`;
        try {
            await navigator.clipboard.writeText(text);
            toast.success('Share link copied');
        } catch {
            window.location.href = `mailto:?subject=${encodeURIComponent('AVE Construction Quotation')}&body=${encodeURIComponent(text)}`;
        }
    };

    if (!quote || !totals) return <div className="container mt-4">Loading quotation…</div>;

    return (
        <div className="quote-print-stage">
            <style>{QUOTE_PRINT_CSS}</style>
            <div className="no-print d-flex gap-2 flex-wrap mb-3">
                <Link to="/admin/quotes" className="btn btn-sm" style={actionBtn}>← Dashboard</Link>
                <Link to={`/admin/quotes/${quote._id}`} className="btn btn-sm" style={actionBtn}>Edit</Link>
                <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => window.print()}>Print / Save PDF</button>
                <button type="button" className="btn btn-sm" style={actionBtn} onClick={share}>Share</button>
            </div>

            <div className="quote-sheet">
                <table className="quote-print-table">
                    <thead>
                        <tr>
                            <th>
                                <QuoteLetterhead
                                    docTitle="CONSTRUCTION QUOTATION"
                                    quoteNumber={`${quote.quoteNumber}${quote.version > 1 ? ` / V${quote.version}` : ''}`}
                                    quoteDate={fmt(quote.quoteDate)}
                                    meta={[
                                        `${companyPhone}`
                                        'aveconstructionandinteriors@gmail.com',
                                    ]}
                                />
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>
                <div style={{ padding: '12px 0 0' }}>

                <table style={{ width: '100%', fontSize: 13, margin: '16px 0' }}>
                    <tbody>
                        <tr><td><strong>Client:</strong> {quote.clientName}</td><td><strong>Project:</strong> {quote.projectName || '—'}</td></tr>
                        <tr><td><strong>Location:</strong> {quote.siteLocation || '—'}</td><td><strong>Contact:</strong> {quote.contactNumber || '—'}</td></tr>
                        <tr><td><strong>Plot size:</strong> {quote.plotSize || '—'}</td><td><strong>Built-up area:</strong> {quote.builtUpArea || '—'}</td></tr>
                        <tr><td><strong>Floors:</strong> {quote.floorsCount || '—'}</td><td><strong>Type:</strong> {quote.projectType}</td></tr>
                        <tr><td><strong>Package:</strong> {packageLabel(quote.package)}</td><td><strong>Valid until:</strong> {fmt(quote.validUntil)}</td></tr>
                        <tr><td><strong>Prepared by:</strong> {quote.preparedBy}</td><td><strong>Email:</strong> {quote.email || '—'}</td></tr>
                    </tbody>
                </table>

                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                    <thead>
                        <tr style={{ background: '#111', color: '#fff' }}>
                            {['Sr', 'Category', 'Description', 'Specification', 'Unit', 'Qty', 'Rate', 'Amount'].map((h) => (
                                <th key={h} style={{ padding: '7px 6px', textAlign: h === 'Amount' || h === 'Qty' || h === 'Rate' ? 'right' : 'left' }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((item, i) => {
                            const amt = lineAmounts(item);
                            const rate = quote.showBreakupOnQuote
                                ? `M ${inr(item.materialRate)} + L ${inr(item.labourRate)}`
                                : inr(amt.sellingRate);
                            return (
                                <tr key={item._id || i} style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={{ padding: 6 }}>{i + 1}</td>
                                    <td style={{ padding: 6 }}>{item.category}<div style={{ color: '#888' }}>{item.floor} · {item.room}</div></td>
                                    <td style={{ padding: 6 }}><strong>{item.name}</strong><div>{item.description}</div></td>
                                    <td style={{ padding: 6 }}>{item.specification}{item.brand ? ` · ${item.brand}` : ''}{item.material ? ` · ${item.material}` : ''}</td>
                                    <td style={{ padding: 6 }}>{item.unit}</td>
                                    <td style={{ padding: 6, textAlign: 'right' }}>{amt.billableQty}</td>
                                    <td style={{ padding: 6, textAlign: 'right' }}>{rate}</td>
                                    <td style={{ padding: 6, textAlign: 'right' }}>{inr(amt.total)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                <div style={{ display: 'flex', gap: 24, marginTop: 18, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 240 }}>
                        <h6 style={{ color: GOLD }}>Category summary</h6>
                        {Object.entries(totals.categoryTotals).map(([cat, val]) => (
                            <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '3px 0' }}>
                                <span>{cat}</span><span>{inr(val)}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{ width: 280 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{inr(totals.subtotal)}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Discount</span><span>{inr(totals.discount)}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>GST ({totals.gstPercent}%)</span><span>{inr(totals.gstAmount)}</span></div>
                        {totals.transportation > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Transportation</span><span>{inr(totals.transportation)}</span></div>}
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, borderTop: `2px solid ${GOLD}`, marginTop: 8, paddingTop: 8 }}>
                            <span>Grand Total</span><span>{inr(totals.grandTotal)}</span>
                        </div>
                    </div>
                </div>

                <h6 style={{ marginTop: 22, color: GOLD }}>Scope of work</h6>
                <p style={{ fontSize: 12 }}><strong>Inclusions:</strong> {quote.inclusions}</p>
                <p style={{ fontSize: 12 }}><strong>Exclusions:</strong> {quote.exclusions}</p>
                <p style={{ fontSize: 12 }}><strong>Specifications:</strong> {quote.specifications}</p>
                <p style={{ fontSize: 12 }}><strong>Timeline:</strong> {quote.timeline}</p>
                <p style={{ fontSize: 12 }}><strong>Warranty:</strong> {quote.warranty}</p>
                <p style={{ fontSize: 12 }}><strong>Client responsibilities:</strong> {quote.clientResponsibilities}</p>
                <p style={{ fontSize: 12 }}><strong>Conditions:</strong> {quote.additionalConditions}</p>
                <p style={{ fontSize: 12 }}><strong>Validity:</strong> {quote.priceValidity}</p>

                <h6 style={{ marginTop: 18, color: GOLD }}>Payment schedule</h6>
                <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
                    <thead><tr><th align="left">Stage</th><th align="right">%</th><th align="right">Amount</th></tr></thead>
                    <tbody>
                        {totals.payments.map((row, i) => (
                            <tr key={i}><td>{row.name}</td><td align="right">{row.amountType === 'fixed' ? '—' : `${row.percent}%`}</td><td align="right">{inr(row.amount)}</td></tr>
                        ))}
                    </tbody>
                </table>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 56, fontSize: 12 }}>
                    <div style={{ minWidth: 220, borderTop: '1px solid #999', paddingTop: 8, textAlign: 'center' }}>Client Signature</div>
                    <div style={{ minWidth: 260, borderTop: '1px solid #999', paddingTop: 8, textAlign: 'center' }}>For AVE Construction & Interiors<br />Company Representative</div>
                </div>
                </div>
                            </td>
                        </tr>
                    </tbody>
                    <QuotePageGutter />
                </table>
            </div>
        </div>
    );
};

export default QuotePrint;
