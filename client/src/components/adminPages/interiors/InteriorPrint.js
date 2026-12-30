import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../../utils/adminAuth';
import { downloadInteriorExcel, inr, totalsFromQuote } from '../../../utils/interiorQuoteCalc';
import { downloadQuoteImage, downloadQuotePdf } from '../../../utils/villaQuoteExport';
import { QUOTE_PRINT_CSS, usePrintPageChrome } from '../quotes/QuoteLetterhead';
import InteriorQuoteSheet from './InteriorQuoteSheet';

const ACTION_GOLD = '#c8a96e';
const actionBtn = { background: ACTION_GOLD, color: '#111', borderColor: ACTION_GOLD, fontWeight: 600 };

const InteriorPrint = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const autoExport = searchParams.get('export');
    const autoRan = useRef(false);
    usePrintPageChrome();
    const [quote, setQuote] = useState(null);
    const [settings, setSettings] = useState(null);
    const [exporting, setExporting] = useState('');
    const sheetRef = useRef(null);

    useEffect(() => {
        const load = async () => {
            try {
                const [quoteRes, setRes] = await Promise.all([
                    fetch(`/api/interior-quotes/${id}`, { headers: adminAuthHeaders() }),
                    fetch('/api/interior-quotes/settings', { headers: adminAuthHeaders() }),
                ]);
                const quoteData = await quoteRes.json();
                const setData = await setRes.json();
                if (!quoteRes.ok) throw new Error(quoteData.error || 'Quotation not found');
                setQuote(quoteData.quote);
                setSettings(setData.settings);
            } catch (err) {
                toast.error(err.message);
            }
        };
        load();
    }, [id]);

    const calc = useMemo(() => (quote ? totalsFromQuote(quote) : null), [quote]);

    const exportQuote = async (kind) => {
        try {
            setExporting(kind);
            if (kind === 'excel') await downloadInteriorExcel(quote);
            if (kind === 'pdf') await downloadQuotePdf(sheetRef.current, quote);
            if (kind === 'image') await downloadQuoteImage(sheetRef.current, quote);
            toast.success(kind === 'excel' ? 'Excel downloaded' : kind === 'pdf' ? 'PDF downloaded' : 'Image downloaded');
        } catch (err) {
            toast.error(err.message || 'Export failed');
        } finally {
            setExporting('');
        }
    };

    useEffect(() => {
        if (!quote || !calc || !autoExport || autoRan.current) return;
        if (!['excel', 'pdf', 'image', 'print'].includes(autoExport)) return;
        const timer = window.setTimeout(async () => {
            autoRan.current = true;
            try {
                if (autoExport === 'print') window.print();
                else await exportQuote(autoExport);
            } finally {
                navigate(`/admin/interiors/${id}/print`, { replace: true });
            }
        }, 80);
        return () => window.clearTimeout(timer);
    }, [quote, calc, autoExport, id, navigate]);

    const share = async () => {
        const url = window.location.href;
        const text = `AVE Interior quotation ${quote.quoteNumber} — ${quote.clientName} — ${inr(quote.grandTotal)}\n${url}`;
        try {
            await navigator.clipboard.writeText(text);
            toast.success('Share link copied');
        } catch {
            window.location.href = `mailto:?subject=${encodeURIComponent('AVE Interior Quotation')}&body=${encodeURIComponent(text)}`;
        }
    };

    if (!quote || !calc) return <div className="container mt-4">Loading quotation…</div>;

    return (
        <div className="quote-print-stage">
            <style>{QUOTE_PRINT_CSS}</style>
            <div className="no-print d-flex gap-2 flex-wrap mb-3">
                <Link to="/admin/interiors" className="btn btn-sm" style={actionBtn}>← Dashboard</Link>
                <Link to={`/admin/interiors/${quote._id}`} className="btn btn-sm" style={actionBtn}>Edit</Link>
                <button type="button" className="btn btn-sm" style={actionBtn} disabled={Boolean(exporting)} onClick={() => exportQuote('excel')}>
                    {exporting === 'excel' ? 'Saving Excel…' : 'Save Excel'}
                </button>
                <button type="button" className="btn btn-sm" style={actionBtn} disabled={Boolean(exporting)} onClick={() => exportQuote('pdf')}>
                    {exporting === 'pdf' ? 'Saving PDF…' : 'Save PDF'}
                </button>
                <button type="button" className="btn btn-sm" style={actionBtn} disabled={Boolean(exporting)} onClick={() => exportQuote('image')}>
                    {exporting === 'image' ? 'Saving image…' : 'Save Image'}
                </button>
                <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => window.print()}>Print</button>
                <button type="button" className="btn btn-sm" style={actionBtn} onClick={share}>Share</button>
            </div>

            <InteriorQuoteSheet quote={quote} calc={calc} settings={settings} sheetRef={sheetRef} />
        </div>
    );
};

export default InteriorPrint;
