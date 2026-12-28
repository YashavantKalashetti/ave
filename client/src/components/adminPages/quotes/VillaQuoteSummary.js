import {
    GOLD, BANK_DETAIL_FIELDS, defaultBankDetails, defaultShowBankFields, PAYMENT_TERMS, TIERS, visibleBankFields, WALL_RATE, inr, inrDec, selectionTitle,
} from '../../../utils/villaQuoteEngine';
import { notesHasContent, sanitizeNotes } from './NotesEditor';

const tierMeta = (key) => {
    if (key === 'off') return { key: 'off', label: 'NOT INCLUDED', color: '#6f6a60', text: '#ffffff' };
    if (key === 'hybrid') return { key: 'hybrid', label: 'MIXED', color: '#111111', text: '#c8a96e' };
    if (key === 'custom') return { key: 'custom', label: 'EXTRA', color: '#111111', text: '#c8a96e' };
    if (key === 'premium') return { ...(TIERS.find((t) => t.key === 'premium') || {}), text: '#111111' };
    if (key === 'standard') return { ...(TIERS.find((t) => t.key === 'standard') || {}), text: '#ffffff' };
    if (key === 'luxury') return { ...(TIERS.find((t) => t.key === 'luxury') || {}), text: '#ffffff' };
    const found = TIERS.find((t) => t.key === key) || TIERS[1];
    return { ...found, text: found.key === 'premium' ? '#111111' : '#ffffff' };
};

const ToggleSwitch = ({ on, onChange, onLabel = 'On', offLabel = 'Off' }) => (
    <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => onChange(!on)}
        style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid #cfc6b0',
            background: on ? '#111' : '#fff',
            color: on ? '#fff' : '#555',
            borderRadius: 99,
            padding: '4px 8px 4px 10px',
            fontWeight: 800,
            fontSize: 11,
            letterSpacing: '0.04em',
            cursor: 'pointer',
        }}
    >
        <span>{on ? onLabel : offLabel}</span>
        <span style={{
            width: 34,
            height: 18,
            borderRadius: 99,
            background: on ? GOLD : '#d9d3c6',
            position: 'relative',
            display: 'inline-block',
        }}>
            <span style={{
                position: 'absolute',
                top: 2,
                left: on ? 16 : 2,
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: '#fff',
            }} />
        </span>
    </button>
);

const VillaQuoteSummary = ({
    calc,
    clientName = '',
    siteLocation = '',
    contactNumber = '',
    email = '',
    quoteNumber = '',
    notes = '',
    printMode = false,
    quoteTitle = '',
    quoteDate = '',
    paymentStages = [],
    showCategoryWeights = {},
    showPaymentSchedule = true,
    onShowPaymentScheduleChange,
    showBankDetails = true,
    onShowBankDetailsChange,
    bankDetails = {},
    onBankDetailChange,
    showBankFields = {},
    onShowBankFieldChange,
    onAddExtraPayment,
    onUpdatePaymentStage,
    onRemovePaymentStage,
    onResetPayments,
}) => {
    const hybrid = calc.selection === 'hybrid';
    const showWeight = (key) => showCategoryWeights[key] !== false;
    const breakdownRows = calc.breakdown.filter((row) => (
        row.tier !== 'off' && (!row.extra || (row.included || []).length > 0)
    ));
    const anyWeightShown = breakdownRows.some((row) => showWeight(row.key));
    const percentTotal = calc.payments.reduce((sum, stage) => {
        const grand = Number(calc.grandTotal) || 0;
        if (stage.amountType === 'fixed' && grand > 0) {
            return sum + (Number(stage.amount) / grand) * 100;
        }
        return sum + (Number(stage.percent) || 0);
    }, 0);
    const stageTotal = calc.payments.reduce((sum, stage) => sum + (Number(stage.amount) || 0), 0);
    const draftFor = (stage) => paymentStages.find((row) => row.id === stage.id) || stage;
    const bank = { ...defaultBankDetails(), ...(bankDetails || {}) };
    const bankVisibility = { ...defaultShowBankFields(), ...(showBankFields || {}) };
    const printedBankFields = visibleBankFields(bankDetails, bankVisibility);
    const sheet = {
        background: '#fff',
        border: printMode ? 'none' : `1px solid ${GOLD}`,
        borderRadius: printMode ? 0 : 14,
        overflow: 'hidden',
    };

    return (
        <div className="villa-summary-sheet" style={sheet}>
            <div className="quote-dark" style={{ background: '#111', color: '#fff', padding: printMode ? '10px 14px' : '16px 18px', display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{ minWidth: 0, flex: '1 1 220px' }}>
                    <div className="quote-gold" style={{ color: GOLD, letterSpacing: '0.16em', fontSize: 11, fontWeight: 800 }}>QUOTATION SUMMARY</div>
                    {(clientName || siteLocation) && (
                        <div style={{ fontSize: printMode ? '1.1rem' : '1.25rem', fontWeight: 800, marginTop: 4, color: '#fff' }}>
                            {clientName || 'Client'}{siteLocation ? ` · ${siteLocation}` : ''}
                        </div>
                    )}
                    <div style={{ fontSize: printMode ? 13 : 15, fontWeight: 700, marginTop: 4, color: '#f3f3f3' }}>
                        {selectionTitle(calc.selection)}
                    </div>
                    {!printMode && <div style={{ fontSize: 13, opacity: 0.85, marginTop: 4 }}>www.aveconstructionandinteriors.com</div>}
                    {!printMode && (contactNumber || email) && (
                        <div style={{ fontSize: 13, marginTop: 6, color: '#f3f3f3' }}>
                            {[contactNumber, email].filter(Boolean).join(' · ')}
                        </div>
                    )}
                </div>
                <div style={{ textAlign: 'right', flex: '0 0 auto' }}>
                    <div className="quote-gold" style={{ color: GOLD, fontWeight: 800, letterSpacing: '0.12em', fontSize: 12 }}>
                        {quoteTitle || 'VILLA / RESIDENTIAL QUOTATION'}
                    </div>
                    {!printMode && quoteNumber && <div style={{ fontWeight: 400, fontSize: '1.15rem', marginTop: 4 }}>{quoteNumber}</div>}
                    {!printMode && quoteDate && <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{quoteDate}</div>}
                </div>
            </div>

            <div style={{ padding: printMode ? 12 : 18 }}>
                <h6 style={{ fontWeight: 800, letterSpacing: '0.06em', marginBottom: 10 }}>
                    1. {hybrid ? 'Hybrid selection breakdown' : 'Package selected'}
                </h6>
                {!hybrid && (
                    <p style={{ marginBottom: 12 }}>
                        All 10 categories are set to <strong>{selectionTitle(calc.selection)}</strong> at{' '}
                        {inr(calc.packageRates?.[calc.selection] ?? tierMeta(calc.selection).rate)} / sq. ft.
                    </p>
                )}
                {hybrid && (
                    <p style={{ marginBottom: 12, fontWeight: 400, fontSize: 13 }}>
                        Categories or individual inclusions are mixed / turned off across Standard, Premium, and Luxury.
                    </p>
                )}
                <div className="table-responsive">
                    <table className="table table-sm mb-3" style={{ fontSize: 13 }}>
                        <thead>
                            <tr>
                                <th>Category</th>
                                {anyWeightShown ? <th>Weight</th> : null}
                                <th>Tier</th>
                                <th>Rate / sq.ft</th>
                                {anyWeightShown ? <th>Weighted</th> : null}
                                <th className="text-end">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {breakdownRows.map((row) => {
                                const meta = tierMeta(row.tier);
                                return (
                                    <tr key={row.key} style={row.tier === 'off' ? { opacity: 0.55 } : undefined}>
                                        <td>{row.name}</td>
                                        {anyWeightShown ? <td>{showWeight(row.key) ? row.weightLabel : '—'}</td> : null}
                                        <td>
                                            <span
                                                className={`villa-tier-badge is-${row.tier}`}
                                                style={{
                                                    display: 'inline-table',
                                                    height: 24,
                                                    minWidth: 104,
                                                    background: 'transparent',
                                                    color: meta.text || '#111',
                                                    borderRadius: 24,
                                                    padding: '0 18px',
                                                    textAlign: 'center',
                                                    verticalAlign: 'middle',
                                                    fontSize: 11,
                                                    fontWeight: 700,
                                                    whiteSpace: 'nowrap',
                                                    position: 'relative',
                                                }}
                                            >
                                                <span
                                                    className="villa-tier-badge-fill"
                                                    style={{
                                                        position: 'absolute',
                                                        left: 0,
                                                        right: 0,
                                                        top: 3,
                                                        height: 24,
                                                        borderRadius: 24,
                                                        background: meta.color,
                                                        zIndex: 0,
                                                    }}
                                                />
                                                <span
                                                    className="villa-tier-badge-text"
                                                    style={{
                                                        display: 'table-cell',
                                                        verticalAlign: 'middle',
                                                        lineHeight: 1,
                                                        color: meta.text || '#111',
                                                        fontWeight: 700,
                                                        fontSize: 11,
                                                        background: 'transparent',
                                                        position: 'relative',
                                                        zIndex: 2,
                                                    }}
                                                >
                                                    {meta.label}
                                                </span>
                                            </span>
                                            {row.totalCount ? (
                                                <div style={{ fontSize: 11, color: '#777', marginTop: 3 }}>
                                                    {row.includedCount}/{row.totalCount} items
                                                </div>
                                            ) : null}
                                        </td>
                                        <td>{row.tier === 'off' ? '—' : inr(row.rate)}</td>
                                        {anyWeightShown ? <td>{showWeight(row.key) ? inrDec(row.weightedRate) : '—'}</td> : null}
                                        <td className="text-end">{inr(row.amount)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <h6 style={{ fontWeight: 800, letterSpacing: '0.06em', marginBottom: 8 }}>2. Built-up area &amp; construction cost</h6>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                    <Stat label="Total built-up area" value={`${calc.builtUpArea.toLocaleString('en-IN')} sq. ft.`} />
                    <Stat label="Effective rate" value={`${inrDec(calc.effectiveRate)} / sq. ft.`} />
                    <Stat
                        label="Construction cost"
                        value={inr(calc.constructionCost)}
                        wide
                        hint={`${calc.builtUpArea.toLocaleString('en-IN')} × ${inrDec(calc.effectiveRate)}`}
                    />
                </div>

                <h6 style={{ fontWeight: 800, letterSpacing: '0.06em', marginBottom: 8 }}>3. Compound wall</h6>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                    <Stat label="Running length" value={`${calc.wallLength.toLocaleString('en-IN')} Rft`} />
                    <Stat label="Height" value={`${calc.wallHeight.toLocaleString('en-IN')} ft`} />
                    <Stat label="Wall area" value={`${calc.wallArea.toLocaleString('en-IN')} sq. ft.`} />
                    <Stat label={`Rate`} value={`${inr(calc.wallRate ?? WALL_RATE)} / sq. ft.`} />
                    <Stat
                        label="Compound wall total"
                        value={inr(calc.wallCost)}
                        wide
                        hint={`${calc.wallLength} Rft × ${calc.wallHeight} ft × ${inr(calc.wallRate ?? WALL_RATE)}`}
                    />
                </div>

                <div className="quote-dark villa-keep" style={{
                    background: '#111', color: '#fff', borderRadius: 10, padding: '14px 16px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18,
                }}>
                    <div>
                        <div className="quote-gold" style={{ color: GOLD, letterSpacing: '0.12em', fontSize: 11, fontWeight: 800 }}>4. GRAND TOTAL</div>
                        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 2 }}>Construction + Compound wall</div>
                    </div>
                    <div className="quote-gold" style={{ fontSize: '1.55rem', fontWeight: 800, color: GOLD }}>{inr(calc.grandTotal)}</div>
                </div>

                {(!printMode || showPaymentSchedule) && (
                <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                    <h6 style={{ fontWeight: 800, letterSpacing: '0.06em', margin: 0 }}>5. Mode of payments (stage-wise)</h6>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        {onShowPaymentScheduleChange ? (
                            <ToggleSwitch
                                on={showPaymentSchedule}
                                onChange={onShowPaymentScheduleChange}
                                onLabel="On"
                                offLabel="Off"
                            />
                        ) : null}
                        {!printMode && showPaymentSchedule && onResetPayments && (
                            <button
                                type="button"
                                onClick={onResetPayments}
                                style={{
                                    border: '1px solid #cfc6b0', background: '#fff', borderRadius: 99,
                                    padding: '4px 10px', fontWeight: 700, fontSize: 11, cursor: 'pointer',
                                }}
                            >
                                Reset default %
                            </button>
                        )}
                    </div>
                </div>
                {showPaymentSchedule && (
                <>
                <div className="table-responsive">
                    <table className="table table-sm mb-0" style={{ fontSize: 13 }}>
                        <thead>
                            <tr>
                                <th>Stage</th>
                                <th style={{ width: 110 }}>%</th>
                                <th className="text-end">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {calc.payments.map((stage, index) => {
                                const draft = draftFor(stage);
                                const grand = Number(calc.grandTotal) || 0;
                                const shownPercent = stage.amountType === 'fixed' && grand > 0
                                    ? Math.round((Number(stage.amount) / grand) * 10000) / 100
                                    : (draft.percent ?? stage.percent);
                                return (
                                <tr key={stage.id || `${stage.name}-${index}`}>
                                    <td>
                                        {!printMode && onUpdatePaymentStage ? (
                                            <input
                                                className="form-control"
                                                value={draft.name ?? stage.name}
                                                onChange={(e) => onUpdatePaymentStage(stage.id, { name: e.target.value })}
                                                placeholder={stage.extra ? 'Upgrade / Extra work' : 'Stage name'}
                                                style={{ fontWeight: 400, padding: '4px 8px' }}
                                            />
                                        ) : (
                                            stage.name
                                        )}
                                    </td>
                                    <td>
                                        {!printMode && onUpdatePaymentStage ? (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                <input
                                                    className="form-control"
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    step="0.01"
                                                    value={shownPercent}
                                                    onChange={(e) => onUpdatePaymentStage(stage.id, {
                                                        amountType: 'percent',
                                                        percent: e.target.value,
                                                    })}
                                                    style={{ width: 72, fontWeight: 400, padding: '4px 8px' }}
                                                />
                                                <span>%</span>
                                            </div>
                                        ) : (
                                            `${Number(shownPercent || 0)}%`
                                        )}
                                    </td>
                                    <td className="text-end">
                                        {!printMode && onUpdatePaymentStage ? (
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                                                <input
                                                    className="form-control"
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={draft.amountType === 'fixed' ? (draft.amount ?? stage.amount) : stage.amount}
                                                    onChange={(e) => {
                                                        const amt = e.target.value;
                                                        const percent = grand > 0
                                                            ? Math.round((Number(amt || 0) / grand) * 10000) / 100
                                                            : 0;
                                                        onUpdatePaymentStage(stage.id, {
                                                            amountType: 'fixed',
                                                            amount: amt,
                                                            percent,
                                                        });
                                                    }}
                                                    style={{ width: 110, fontWeight: 400, padding: '4px 8px', textAlign: 'right' }}
                                                />
                                                {stage.extra && onRemovePaymentStage ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => onRemovePaymentStage(stage.id)}
                                                        style={{
                                                            border: '1px solid #cfc6b0', background: '#fff', borderRadius: 99,
                                                            padding: '2px 8px', fontSize: 11, fontWeight: 400, cursor: 'pointer',
                                                        }}
                                                    >
                                                        Remove
                                                    </button>
                                                ) : null}
                                            </div>
                                        ) : (
                                            inr(stage.amount)
                                        )}
                                    </td>
                                </tr>
                                );
                            })}
                            <tr>
                                <td><strong>Total payable</strong></td>
                                <td>
                                    <strong>{Number(percentTotal.toFixed(1))}%</strong>
                                </td>
                                <td className="text-end"><strong>{inr(stageTotal)}</strong></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                {!printMode && onAddExtraPayment ? (
                    <button
                        type="button"
                        onClick={onAddExtraPayment}
                        style={{
                            marginTop: 10,
                            border: '1px solid #c8a96e',
                            background: '#c8a96e',
                            color: '#111',
                            borderRadius: 8,
                            padding: '7px 12px',
                            fontWeight: 600,
                            fontSize: 12,
                            cursor: 'pointer',
                        }}
                    >
                        + Add upgrade / extra work
                    </button>
                ) : null}
                {!printMode && Math.abs(percentTotal - 100) > 0.05 && (
                    <p style={{ margin: '8px 0 0', fontSize: 12, color: '#8a6d3b' }}>
                        Percents currently total {Number(percentTotal.toFixed(1))}% — stage amounts will not match the grand total until they add up to 100%.
                    </p>
                )}
                <div style={{ marginTop: 14 }}>
                    <h6 style={{ fontWeight: 800, letterSpacing: '0.06em', marginBottom: 8 }}>Payment Terms</h6>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#333' }}>
                        {PAYMENT_TERMS.map((term) => (
                            <li key={term} style={{ marginBottom: 5, lineHeight: 1.45 }}>{term}</li>
                        ))}
                    </ul>
                </div>
                </>
                )}
                </div>
                )}

                {(!printMode || (showBankDetails && printedBankFields.length > 0)) && (
                    <div style={{ marginTop: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                            <h6 style={{ fontWeight: 800, letterSpacing: '0.06em', margin: 0 }}>BANK DETAILS</h6>
                            {onShowBankDetailsChange ? (
                                <ToggleSwitch
                                    on={showBankDetails}
                                    onChange={onShowBankDetailsChange}
                                    onLabel="On"
                                    offLabel="Off"
                                />
                            ) : null}
                        </div>
                        {showBankDetails && !printMode && (
                            <div style={{ fontSize: 13, color: '#333' }}>
                                {BANK_DETAIL_FIELDS.map((field) => (
                                    <div key={field.key} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 160, margin: 0, fontWeight: 500, fontSize: 13 }}>
                                            <input
                                                type="checkbox"
                                                checked={bankVisibility[field.key] !== false}
                                                onChange={(e) => onShowBankFieldChange?.(field.key, e.target.checked)}
                                                style={{ width: 13, height: 13, margin: 0, flex: '0 0 13px', accentColor: '#111' }}
                                            />
                                            {field.label}
                                        </label>
                                        <input
                                            className="form-control"
                                            value={bank[field.key] || ''}
                                            onChange={(e) => onBankDetailChange?.(field.key, e.target.value)}
                                            placeholder="Leave blank to hide"
                                            disabled={bankVisibility[field.key] === false}
                                            style={{ fontWeight: 400, padding: '4px 8px', maxWidth: 360, opacity: bankVisibility[field.key] === false ? 0.5 : 1 }}
                                        />
                                    </div>
                                ))}
                                <p style={{ margin: '4px 0 0', fontSize: 11, color: '#777' }}>
                                    Tick a line to include it. Blank lines are left off the quotation.
                                </p>
                            </div>
                        )}
                        {showBankDetails && printMode && printedBankFields.length > 0 && (
                            <div style={{ fontSize: 13, color: '#333' }}>
                                {printedBankFields.map((field) => (
                                    <div key={field.key} style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
                                        <div style={{ minWidth: 140 }}>{field.label}:</div>
                                        <div>{field.value}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {notesHasContent(notes) ? (
                    <div className="villa-notes" style={{ margin: '14px 0 0', fontSize: 13, color: '#444' }}>
                        <strong>Notes:</strong>
                        <div
                            style={{ marginTop: 6 }}
                            dangerouslySetInnerHTML={{ __html: sanitizeNotes(notes) }}
                        />
                    </div>
                ) : null}

                {printMode && (
                    <div style={{ marginTop: 14 }}>
                        <h6 style={{ fontWeight: 800, letterSpacing: '0.06em', marginBottom: 8 }}>Included scope</h6>
                        {calc.breakdown.filter((row) => (row.included || []).some((item) => Number(item.qty) > 0)).map((row) => (
                            <div key={row.key} className="villa-scope-block" style={{ marginBottom: 8 }}>
                                <div style={{ fontWeight: 800, fontSize: 13 }}>{row.name} · {tierMeta(row.tier).label}</div>
                                <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 12 }}>
                                    {row.included.filter((item) => Number(item.qty) > 0).map((item) => (
                                        <li key={item.id} style={{ marginBottom: 2 }}>
                                            {item.text}{item.custom ? ' *' : ''}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const Stat = ({ label, value, hint, wide }) => (
    <div style={{
        gridColumn: wide ? '1 / -1' : undefined,
        background: '#f7f4ea',
        border: '1px solid #eadfb8',
        borderRadius: 10,
        padding: '10px 12px',
    }}>
        <div style={{ fontSize: 11, letterSpacing: '0.08em', fontWeight: 800, color: '#6b6558' }}>{label.toUpperCase()}</div>
        <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: 2 }}>{value}</div>
        {hint && <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>{hint}</div>}
    </div>
);

export { ToggleSwitch };
export default VillaQuoteSummary;
