import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../../utils/adminAuth';
import { calculateVillaQuote, defaultTiers, inr } from '../../../utils/villaQuoteEngine';
import { downloadQuoteExcel, downloadQuoteImage, downloadQuotePdf } from '../../../utils/villaQuoteExport';
import VillaQuoteSummary from './VillaQuoteSummary';
import QuoteLetterhead, { QUOTE_PRINT_CSS, QuotePageGutter, usePrintPageChrome } from './QuoteLetterhead';

const ACTION_GOLD = '#c8a96e';
const actionBtn = { background: ACTION_GOLD, color: '#111', borderColor: ACTION_GOLD, fontWeight: 600 };

const VillaQuotePrint = () => {
    const { id } = useParams();
    usePrintPageChrome();
    const [quote, setQuote] = useState(null);
    const [exporting, setExporting] = useState('');
    const sheetRef = useRef(null);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch(`/api/villa-quotes/${id}`, { headers: adminAuthHeaders() });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Quotation not found');
                setQuote(data.quote);
            } catch (err) {
                toast.error(err.message);
            }
        };
        load();
    }, [id]);

    const calc = useMemo(() => {
        if (!quote) return null;
        return calculateVillaQuote({
            builtUpArea: quote.builtUpArea,
            wallLength: quote.wallLength,
            wallHeight: quote.wallHeight,
            categoryTiers: { ...defaultTiers('premium'), ...(quote.categoryTiers || {}) },
            lineSelections: quote.lineSelections || {},
            packageRates: {
                standard: quote.standardRate,
                premium: quote.premiumRate,
                luxury: quote.luxuryRate,
            },
            wallRate: quote.wallRate,
            linePrices: quote.linePrices || {},
            customLinePrices: quote.customLinePrices || {},
            lineQty: quote.lineQty || {},
            lineRate: quote.lineRate || {},
            categoryWeights: quote.categoryWeights || {},
            paymentPercents: quote.paymentPercents || (quote.payments || []).map((stage) => stage.percent),
            extraPayments: quote.extraPayments || [],
            paymentStages: quote.paymentStages || quote.payments || [],
            extraWorks: quote.extraWorks || [],
        });
    }, [quote]);

    const quoteDate = quote
        ? new Date(quote.updatedAt || Date.now()).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
        : '';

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

    const exportQuote = async (kind) => {
        try {
            setExporting(kind);
            if (kind === 'excel') await downloadQuoteExcel(quote, calc);
            if (kind === 'pdf') await downloadQuotePdf(sheetRef.current, quote);
            if (kind === 'image') await downloadQuoteImage(sheetRef.current, quote);
            toast.success(kind === 'excel' ? 'Excel downloaded' : kind === 'pdf' ? 'PDF downloaded' : 'Image downloaded');
        } catch (err) {
            toast.error(err.message || 'Export failed');
        } finally {
            setExporting('');
        }
    };

    if (!quote || !calc) return <div className="container mt-4">Loading quotation…</div>;

    return (
        <div className="quote-print-stage">
            <style>{QUOTE_PRINT_CSS}</style>
            <div className="no-print d-flex gap-2 flex-wrap mb-3">
                <Link to="/admin/quotes" className="btn btn-sm" style={actionBtn}>← Dashboard</Link>
                <Link to={`/admin/quotes/${quote._id}`} className="btn btn-sm" style={actionBtn}>Edit</Link>
                <Link to={`/admin/boq/new?fromQuote=${quote._id}`} className="btn btn-sm" style={actionBtn}>Create BOQ</Link>
                <button type="button" className="btn btn-sm" style={actionBtn} disabled={Boolean(exporting)} onClick={() => exportQuote('excel')}>
                    {exporting === 'excel' ? 'Saving Excel…' : 'Save Excel'}
                </button>
                <button type="button" className="btn btn-sm" style={actionBtn} disabled={Boolean(exporting)} onClick={() => exportQuote('pdf')}>
                    {exporting === 'pdf' ? 'Saving PDF…' : 'Save PDF'}
                </button>
                <button type="button" className="btn btn-sm" style={actionBtn} disabled={Boolean(exporting)} onClick={() => exportQuote('image')}>
                    {exporting === 'image' ? 'Saving image…' : 'Save Image'}
                </button>
                <button type="button" className="btn btn-sm" style={actionBtn} disabled={Boolean(exporting)} onClick={() => window.print()}>
                    Print
                </button>
                <button type="button" className="btn btn-sm" style={actionBtn} onClick={share}>Share</button>
            </div>

            <div ref={sheetRef} className="quote-sheet">
                <table className="quote-print-table">
                    <thead>
                        <tr>
                            <th>
                                <QuoteLetterhead
                                    docTitle={quote.quoteTitle || 'VILLA / RESIDENTIAL QUOTATION'}
                                    quoteNumber={quote.quoteNumber}
                                    quoteDate={quoteDate}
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
                                    clientName={quote.clientName}
                                    siteLocation={quote.siteLocation}
                                    contactNumber={quote.contactNumber}
                                    email={quote.email}
                                    quoteNumber={quote.quoteNumber}
                                    quoteTitle={quote.quoteTitle || 'VILLA / RESIDENTIAL QUOTATION'}
                                    quoteDate={quoteDate}
                                    notes={quote.notes}
                                    showPaymentSchedule={quote.showPaymentSchedule !== false}
                                    showBankDetails={quote.showBankDetails !== false}
                                    bankDetails={quote.bankDetails || {}}
                                    showBankFields={quote.showBankFields || {}}
                                    showCategoryWeights={quote.showCategoryWeights || {}}
                                    printMode
                                />
                            </td>
                        </tr>
                    </tbody>
                    <QuotePageGutter />
                </table>
            </div>
        </div>
    );
};

export default VillaQuotePrint;
