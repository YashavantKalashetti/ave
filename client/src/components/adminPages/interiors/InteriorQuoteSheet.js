import QuoteLetterhead, { QuotePageGutter } from '../quotes/QuoteLetterhead';
import { GOLD, TERM_FIELDS, displayDate, inr, isBillable, lineAmounts } from '../../../utils/interiorQuoteCalc';

const InteriorQuoteSheet = ({ quote, calc, settings, sheetRef }) => {
    const shown = (quote?.items || []).filter((item) => item.status !== 'excluded');
    if (!quote || !calc) return null;

    return (
        <div ref={sheetRef} className="quote-sheet">
            <style>{`
                .interior-preview-totals,
                .interior-preview-totals div,
                .interior-preview-totals span,
                .interior-preview-totals strong {
                    color: #ffffff !important;
                }
                .interior-preview-totals .interior-preview-grand,
                .interior-preview-totals .interior-preview-grand span {
                    color: ${GOLD} !important;
                }
            `}</style>
            <table className="quote-print-table">
                <thead>
                    <tr>
                        <th>
                            <QuoteLetterhead
                                docTitle="INTERIOR QUOTATION"
                                quoteNumber={`${quote.quoteNumber || 'Draft'}${quote.version > 1 ? ` · V${quote.version}` : ''}`}
                                quoteDate={displayDate(quote.quoteDate)}
                                meta={[
                                    settings?.companyPhone || '+91 7676751561',
                                    settings?.companyEmail || 'aveconstructionandinteriors@gmail.com',
                                ]}
                            />
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>
                            <div style={{ padding: '12px 0 0' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16, fontSize: 13 }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <div><strong>Client:</strong> {quote.clientName || '—'}</div>
                                        <div><strong>Project:</strong> {quote.projectName || '—'}</div>
                                        <div><strong>Location:</strong> {quote.siteLocation || '—'}</div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <div><strong>Package:</strong> {(quote.package || '').toUpperCase() || '—'}</div>
                                        <div><strong>Project type:</strong> {quote.projectType || '—'}</div>
                                        <div><strong>Valid until:</strong> {displayDate(quote.validUntil)}</div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <div><strong>Carpet area:</strong> {quote.carpetArea || '—'}</div>
                                        <div><strong>Built-up area:</strong> {quote.builtUpArea || '—'}</div>
                                    </div>
                                </div>

                                <h6 style={{ fontWeight: 800 }}>Detailed BOQ</h6>
                                <div className="table-responsive">
                                    <table className="table table-sm" style={{ fontSize: 12 }}>
                                        <thead>
                                            <tr>
                                                <th>Sr.</th><th>Area</th><th>Item</th><th>Specification</th><th>Unit</th><th>Qty</th><th>Rate</th><th className="text-end">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {shown.map((item, index) => {
                                                const amt = lineAmounts(item);
                                                return (
                                                    <tr key={item._id || index} style={{ opacity: isBillable(item) ? 1 : 0.55 }}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.room}</td>
                                                        <td>{item.name}{item.status === 'optional' ? ' (Optional)' : ''}</td>
                                                        <td>{[item.specification, item.material, item.brand, item.finish, item.hardware].filter(Boolean).join(' · ')}</td>
                                                        <td>{item.unit}</td>
                                                        <td>{amt.size}</td>
                                                        <td>{inr(amt.combinedRate)}</td>
                                                        <td className="text-end">{inr(amt.total)}</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>

                                <h6 style={{ fontWeight: 800, marginTop: 18 }}>Room-wise summary</h6>
                                <table className="table table-sm" style={{ fontSize: 13, maxWidth: 420 }}>
                                    <tbody>
                                        {Object.entries(calc.roomTotals || {}).map(([room, amount]) => (
                                            <tr key={room}><td>{room}</td><td className="text-end">{inr(amount)}</td></tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="villa-keep interior-preview-totals" style={{ background: '#111', color: '#fff', borderRadius: 10, padding: 14, margin: '16px 0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{inr(calc.subtotal)}</span></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}><span>Discount</span><span>{inr(calc.discount)}</span></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}><span>GST {calc.gstPercent}%</span><span>{inr(calc.gstAmount)}</span></div>
                                    <div className="interior-preview-grand" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, color: GOLD, fontWeight: 800, fontSize: '1.2rem' }}>
                                        <span>Grand Total</span><span>{inr(calc.grandTotal)}</span>
                                    </div>
                                </div>

                                <h6 style={{ fontWeight: 800 }}>Payment schedule</h6>
                                <table className="table table-sm" style={{ fontSize: 13 }}>
                                    <thead><tr><th>Stage</th><th>%</th><th className="text-end">Amount</th></tr></thead>
                                    <tbody>
                                        {(calc.payments || []).map((stage) => (
                                            <tr key={stage.name}><td>{stage.name}</td><td>{stage.percent}%</td><td className="text-end">{inr(stage.amount)}</td></tr>
                                        ))}
                                    </tbody>
                                </table>

                                <h6 style={{ fontWeight: 800, marginTop: 16 }}>Terms &amp; conditions</h6>
                                {TERM_FIELDS.map((field) => quote.terms?.[field.key] ? (
                                    <p key={field.key} style={{ fontSize: 12, marginBottom: 8 }}>
                                        <strong>{field.label}:</strong> {quote.terms[field.key]}
                                    </p>
                                ) : null)}

                                <div className="quote-keep" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 48 }}>
                                    <div>
                                        <div style={{ borderTop: '1px solid #111', paddingTop: 8, fontSize: 13 }}>Client Signature</div>
                                    </div>
                                    <div>
                                        <div style={{ borderTop: '1px solid #111', paddingTop: 8, fontSize: 13 }}>Company Representative</div>
                                        <div style={{ fontSize: 12, color: '#666' }}>{quote.preparedBy}</div>
                                    </div>
                                </div>
                            </div>
                        </td>
                    </tr>
                </tbody>
                <QuotePageGutter />
            </table>
        </div>
    );
};

export default InteriorQuoteSheet;
