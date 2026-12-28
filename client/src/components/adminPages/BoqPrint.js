import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../utils/adminAuth';
import { buildBoqHtml, downloadBoqCsv, downloadBoqWord, printBoqDocument } from '../../utils/boqDocument';
import { downloadQuoteImage } from '../../utils/villaQuoteExport';
import { usePrintPageChrome } from './quotes/QuoteLetterhead';

const GOLD = '#c8a96e';
const actionBtn = { background: GOLD, color: '#111', borderColor: GOLD, fontWeight: 600 };

const BoqPrint = () => {
    const { id } = useParams();
    usePrintPageChrome();
    const [boq, setBoq] = useState(null);
    const [loading, setLoading] = useState(true);
    const [savingImage, setSavingImage] = useState(false);
    const frameRef = useRef(null);

    const saveImage = async () => {
        const sheet = frameRef.current?.contentDocument?.querySelector('.boq-sheet');
        if (!sheet) return toast.warn('Preview is still loading');
        setSavingImage(true);
        try {
            await downloadQuoteImage(sheet, {
                quoteNumber: `AVE-BOQ-${String(boq._id || 'draft').slice(-6).toUpperCase()}`,
                clientName: boq.clientName,
            });
            toast.success('Image downloaded');
        } catch (err) {
            toast.error(err.message || 'Could not save image');
        } finally {
            setSavingImage(false);
        }
    };

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch(`/api/boq/${id}`, { headers: adminAuthHeaders() });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'BOQ not found');
                setBoq(data.boq);
            } catch (err) {
                toast.error(err.message);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    if (loading) return <div className="container mt-4">Loading quotation…</div>;
    if (!boq) {
        return (
            <div className="container mt-4">
                Quotation not found. <Link to="/admin/boq">Back to list</Link>
            </div>
        );
    }

    return (
        <div className="quote-print-stage">
            <style>{`
                .quote-print-stage { background: #eceae4; min-height: 100vh; padding: 20px 16px 48px; }
                .quote-print-stage .boq-print-actions { max-width: 210mm; margin: 0 auto 14px; }
                .quote-print-stage iframe { width: 210mm; max-width: 100%; min-height: 297mm; display: block; margin: 0 auto; border: 1px solid #eadfb8; background: #fff; box-shadow: 0 8px 28px rgba(17,17,17,0.08); }
                @page { size: A4 portrait; margin: 0; }
                @media print {
                    nav.navbar, .footer, a[title="Chat with us on WhatsApp"], .boq-print-actions { display: none !important; }
                    html, body, .root-layout, .main-layout, .quote-print-stage { padding: 0 !important; margin: 0 !important; background: #fff !important; }
                    iframe { border: none !important; width: 100% !important; min-height: 100vh !important; box-shadow: none !important; }
                }
            `}</style>
            <div className="boq-print-actions no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16, alignItems: 'center' }}>
                <Link to="/admin/boq" className="btn btn-sm" style={actionBtn}>← All BOQs</Link>
                <Link to={`/admin/boq/${boq._id}`} className="btn btn-sm" style={actionBtn}>Edit</Link>
                <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => printBoqDocument(boq)}>
                    Print / Save PDF
                </button>
                <button type="button" className="btn btn-sm" style={actionBtn} disabled={savingImage} onClick={saveImage}>
                    {savingImage ? 'Saving image…' : 'Save Image'}
                </button>
                <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => downloadBoqWord(boq)}>Download Word</button>
                <button type="button" className="btn btn-sm" style={actionBtn} onClick={() => downloadBoqCsv(boq)}>Download CSV</button>
            </div>
            <iframe
                ref={frameRef}
                title="BOQ preview"
                srcDoc={buildBoqHtml(boq)}
            />
        </div>
    );
};

export default BoqPrint;
