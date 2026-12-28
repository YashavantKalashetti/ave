import { useEffect } from 'react';
import logo from '../../../images/ave.jpeg';

export const GOLD = '#c8a96e';

export const usePrintPageChrome = () => {
    useEffect(() => {
        const previousTitle = document.title;
        document.body.classList.add('quote-print-view');
        document.title = ' ';
        const keepBlankTitle = () => {
            document.title = ' ';
        };
        const afterPrint = () => {
            document.title = previousTitle;
        };
        window.addEventListener('beforeprint', keepBlankTitle);
        window.addEventListener('afterprint', afterPrint);
        return () => {
            document.body.classList.remove('quote-print-view');
            document.title = previousTitle;
            window.removeEventListener('beforeprint', keepBlankTitle);
            window.removeEventListener('afterprint', afterPrint);
        };
    }, []);
};

export const QUOTE_PRINT_CSS = `
.quote-print-stage {
    background: #eceae4;
    min-height: 100vh;
    padding: 20px 16px 48px;
}
.quote-print-stage .no-print {
    max-width: 210mm;
    margin: 0 auto 14px;
}
.quote-print-table {
    width: 100%;
    border-collapse: collapse;
}
.quote-print-table > thead > tr > th,
.quote-print-table > tbody > tr > td {
    padding: 0;
    border: none;
    font-weight: inherit;
    text-align: left;
    vertical-align: top;
    background: #fff;
}
.quote-sheet {
    width: 210mm;
    max-width: 210mm;
    min-height: 297mm;
    margin: 0 auto;
    padding: 15mm 15mm 22mm 15mm;
    box-sizing: border-box;
    background: #fff;
    border: 1px solid #eadfb8;
    box-shadow: 0 8px 28px rgba(17, 17, 17, 0.08);
}
.quote-letterhead {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 0 0 8px;
    border-bottom: 2px solid ${GOLD};
    background: #fff;
}
.quote-letterhead-brand {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: max-content;
}
.quote-letterhead-brand img {
    height: 44px;
    width: auto;
    display: block;
}
.quote-letterhead-site {
    margin-top: 2px;
    font-size: 12px;
    line-height: 1.25;
    color: #555;
    text-align: center;
    white-space: nowrap;
}
.quote-page-gutter {
    display: none;
}
body.quote-print-view nav.navbar,
body.quote-print-view .footer,
body.quote-print-view .Toastify,
body.quote-print-view a[title="Chat with us on WhatsApp"] {
    display: none !important;
}
body.quote-print-view .main-layout {
    padding-top: 0 !important;
    min-height: 0 !important;
    background: #eceae4 !important;
}
@page {
    size: A4 portrait;
    margin: 0;
}
@media print {
    html, body, #root, .root-layout, .main-layout {
        margin: 0 !important;
        padding: 0 !important;
        padding-top: 0 !important;
        min-height: 0 !important;
        height: auto !important;
        background: #fff !important;
        overflow: visible !important;
    }
    .container,
    .container.mt-4,
    .container.mb-5 {
        max-width: none !important;
        width: auto !important;
        margin: 0 !important;
        padding: 0 !important;
    }
    nav,
    nav.navbar,
    .footer,
    .Toastify,
    a[title="Chat with us on WhatsApp"],
    .no-print {
        display: none !important;
        height: 0 !important;
        overflow: hidden !important;
    }
    .quote-print-stage {
        background: #fff !important;
        min-height: 0 !important;
        padding: 0 !important;
    }
    .quote-sheet {
        width: auto !important;
        max-width: none !important;
        min-height: 0 !important;
        box-shadow: none !important;
        border: none !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: visible !important;
    }
    .table-responsive {
        overflow: visible !important;
    }
    .quote-letterhead {
        padding: 14mm 15mm 8px 15mm !important;
        break-inside: avoid;
        page-break-inside: avoid;
        break-after: avoid;
    }
    .quote-print-table > tbody > tr > td {
        padding: 8px 15mm 0 15mm !important;
    }
    .quote-print-table > thead {
        display: table-header-group !important;
    }
    .quote-print-table > tbody {
        display: table-row-group !important;
    }
    .quote-print-table > tfoot,
    .quote-page-gutter {
        display: table-footer-group !important;
    }
    .quote-page-gutter td {
        padding: 0 15mm !important;
        border: none !important;
        height: 10mm;
    }
    .quote-page-gutter-space {
        height: 10mm;
    }
    .quote-sheet table,
    .quote-sheet table.table {
        page-break-inside: auto;
    }
    .quote-sheet table tr,
    .quote-sheet table.table tr,
    .quote-keep,
    .villa-keep {
        break-inside: avoid;
        page-break-inside: avoid;
        page-break-after: auto;
    }
    .villa-scope-block,
    .villa-scope-block ul,
    .villa-scope-block li {
        break-inside: auto !important;
        page-break-inside: auto !important;
        orphans: 1;
        widows: 1;
    }
    p, td, th {
        orphans: 2;
        widows: 2;
    }
    .quote-sheet,
    .villa-summary-sheet,
    .quote-print-table,
    .villa-notes,
    .villa-notes span {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
    }
    .villa-notes p { margin: 0 0 6px; }
    .villa-notes ul,
    .villa-notes ol { margin: 6px 0; padding-left: 20px; }
    .villa-notes li { margin-bottom: 2px; }
}
`;

export const QuotePageGutter = () => (
    <tfoot className="quote-page-gutter">
        <tr>
            <td><div className="quote-page-gutter-space" /></td>
        </tr>
    </tfoot>
);

const QuoteLetterhead = ({
    docTitle = 'QUOTATION',
    quoteNumber = '',
    quoteDate = '',
    meta = [],
}) => (
    <div className="quote-letterhead">
        <div className="quote-letterhead-brand">
            <img src={logo} alt="" />
            <div className="quote-letterhead-site">www.aveconstructionandinteriors.com</div>
        </div>
        <div style={{ textAlign: 'left', fontSize: 11, lineHeight: 1.4, color: '#111', flex: '0 0 auto' }}>
            <div style={{ color: GOLD, fontWeight: 800, letterSpacing: '0.12em', fontSize: 11 }}>
                {docTitle}
            </div>
            {quoteNumber ? <div><strong>No:</strong> {quoteNumber}</div> : null}
            {quoteDate ? <div><strong>Date:</strong> {quoteDate}</div> : null}
            {meta.filter(Boolean).map((line) => (
                <div key={line}>{line}</div>
            ))}
        </div>
    </div>
);

export default QuoteLetterhead;
