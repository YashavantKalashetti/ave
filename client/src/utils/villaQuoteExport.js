import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { calculateVillaQuote, defaultTiers, inr, PAYMENT_TERMS, selectionTitle, visibleBankFields } from './villaQuoteEngine';
import { notesPlainText } from '../components/adminPages/quotes/NotesEditor';

const WEBSITE = 'www.aveconstructionandinteriors.com';

export const quoteFileName = (quote = {}, ext = '') => {
    const no = String(quote.quoteNumber || 'quotation').replace(/[^\w.-]+/g, '-');
    const client = String(quote.clientName || 'client').replace(/[^\w.-]+/g, '-');
    return `${no}-${client}${ext ? `.${ext}` : ''}`;
};

export const calcFromQuote = (quote) => calculateVillaQuote({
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

const tierLabel = (tier) => {
    if (tier === 'off') return 'Not included';
    if (tier === 'hybrid') return 'Mixed';
    return selectionTitle(tier);
};

const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
};

export const downloadQuoteExcel = (quote, calc) => {
    const data = calc || calcFromQuote(quote);
    const date = new Date(quote.updatedAt || Date.now()).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
    });
    const wb = XLSX.utils.book_new();

    const summaryRows = [
        ['AVE Construction & Interiors'],
        [WEBSITE],
        [],
        [quote.quoteTitle || 'VILLA / RESIDENTIAL QUOTATION'],
        ['Quote No.', quote.quoteNumber || ''],
        ['Date', date],
        ['Package', selectionTitle(data.selection)],
        [],
        ['Client', quote.clientName || ''],
        ['Site', quote.siteLocation || ''],
        [],
        ['Built-up area (sq. ft.)', data.builtUpArea],
        ['Effective rate (₹ / sq. ft.)', data.effectiveRate],
        ['Construction cost (₹)', data.constructionCost],
        ['Wall length (Rft)', data.wallLength],
        ['Wall height (ft)', data.wallHeight],
        ['Wall area (sq. ft.)', data.wallArea],
        ['Wall rate (₹ / sq. ft.)', data.wallRate],
        ['Compound wall (₹)', data.wallCost],
        ['Grand total (₹)', data.grandTotal],
        [],
        ['Notes', notesPlainText(quote.notes) || ''],
        ...(quote.showBankDetails !== false && visibleBankFields(quote.bankDetails, quote.showBankFields).length ? [
            [],
            ['BANK DETAILS'],
            ...visibleBankFields(quote.bankDetails, quote.showBankFields).map((field) => [field.label, field.value]),
        ] : []),
    ];
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows);
    summarySheet['!cols'] = [{ wch: 36 }, { wch: 42 }];
    XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

    const showWeight = (key) => quote.showCategoryWeights?.[key] !== false;
    const shownBreakdown = data.breakdown.filter((row) => row.tier !== 'off' && (!row.extra || (row.included || []).length > 0));
    const anyWeightShown = shownBreakdown.some((row) => showWeight(row.key));
    const categoryRows = anyWeightShown
        ? [
            ['Category', 'Weight', 'Tier', 'Rate / sq.ft', 'Weighted', 'Amount (₹)'],
            ...shownBreakdown.map((row) => [
                row.name,
                showWeight(row.key) ? row.weightLabel : '',
                tierLabel(row.tier),
                row.rate,
                showWeight(row.key) ? row.weightedRate : '',
                row.amount,
            ]),
            [],
            ['Construction cost', '', '', '', '', data.constructionCost],
            ['Compound wall', '', '', '', '', data.wallCost],
            ['Grand total', '', '', '', '', data.grandTotal],
        ]
        : [
            ['Category', 'Tier', 'Rate / sq.ft', 'Amount (₹)'],
            ...shownBreakdown.map((row) => [
                row.name,
                tierLabel(row.tier),
                row.rate,
                row.amount,
            ]),
            [],
            ['Construction cost', '', '', data.constructionCost],
            ['Compound wall', '', '', data.wallCost],
            ['Grand total', '', '', data.grandTotal],
        ];
    const categorySheet = XLSX.utils.aoa_to_sheet(categoryRows);
    categorySheet['!cols'] = [{ wch: 48 }, { wch: 12 }, { wch: 18 }, { wch: 16 }, { wch: 14 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, categorySheet, 'Categories');

    const scopeRows = [
        ['Category', 'Package', 'Inclusion', 'Quantity', 'Rate (₹)', 'Price (₹)'],
    ];
    data.breakdown.forEach((row) => {
        if (row.tier === 'off' || !(row.included || []).length) return;
        (row.included || []).forEach((item) => {
            scopeRows.push([row.name, tierLabel(item.tier), item.text, item.qty, item.itemRate, item.amount]);
        });
    });
    const scopeSheet = XLSX.utils.aoa_to_sheet(scopeRows);
    scopeSheet['!cols'] = [{ wch: 36 }, { wch: 16 }, { wch: 80 }, { wch: 12 }, { wch: 14 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(wb, scopeSheet, 'Scope');

    if (quote.showPaymentSchedule !== false) {
        const paymentRows = [
            ['Stage', '%', 'Amount (₹)'],
            ...data.payments.map((stage) => [
                stage.name,
                stage.extra && stage.amountType !== 'percent' ? '' : stage.percent,
                stage.amount,
            ]),
            ['Total payable', data.payments.reduce((sum, stage) => sum + (Number(stage.percent) || 0), 0), data.payments.reduce((sum, stage) => sum + (Number(stage.amount) || 0), 0)],
            [],
            ['Payment Terms'],
            ...PAYMENT_TERMS.map((term) => [term]),
        ];
        const paymentSheet = XLSX.utils.aoa_to_sheet(paymentRows);
        paymentSheet['!cols'] = [{ wch: 44 }, { wch: 10 }, { wch: 16 }];
        XLSX.utils.book_append_sheet(wb, paymentSheet, 'Payments');
    }

    XLSX.writeFile(wb, quoteFileName(quote, 'xlsx'));
};

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const PDF_MARGIN_MM = 0;
const PDF_FOOTER_MM = 12;
const PDF_HEADER_GAP_MM = 2;
const MAX_HEADER_MM = 42;
const MAX_CANVAS_EDGE = 8192;

const flattenCloneColors = (clonedDoc) => {
    const sheet = clonedDoc.querySelector('.quote-sheet') || clonedDoc.body;
    if (!sheet || !clonedDoc.defaultView) return;
    sheet.style.boxShadow = 'none';
    sheet.style.width = '794px';
    sheet.style.maxWidth = '794px';
    sheet.querySelectorAll('*').forEach((el) => {
        const cs = clonedDoc.defaultView.getComputedStyle(el);
        el.style.color = cs.color;
        el.style.borderColor = cs.borderColor;
        el.style.boxShadow = 'none';
        if (el.classList?.contains('villa-tier-badge-text') || el.classList?.contains('villa-tier-badge')) {
            el.style.backgroundColor = 'transparent';
            el.style.background = 'transparent';
        } else if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') {
            el.style.backgroundColor = cs.backgroundColor;
        }
    });
    sheet.querySelectorAll('.villa-tier-badge').forEach((el) => {
        el.style.display = 'inline-table';
        el.style.minWidth = '104px';
        el.style.height = '24px';
        el.style.lineHeight = '24px';
        el.style.padding = '0 18px';
        el.style.borderRadius = '24px';
        el.style.verticalAlign = 'middle';
        el.style.textAlign = 'center';
        el.style.position = 'relative';
        el.style.background = 'transparent';
        el.style.backgroundColor = 'transparent';
        const fill = el.querySelector('.villa-tier-badge-fill');
        if (fill) {
            fill.style.position = 'absolute';
            fill.style.left = '0';
            fill.style.right = '0';
            fill.style.top = '3px';
            fill.style.height = '24px';
            fill.style.borderRadius = '24px';
            fill.style.zIndex = '0';
        }
        const label = el.querySelector('.villa-tier-badge-text');
        if (label) {
            label.style.display = 'table-cell';
            label.style.verticalAlign = 'middle';
            label.style.textAlign = 'center';
            label.style.lineHeight = '1';
            label.style.padding = '0';
            if (el.classList.contains('is-premium')) label.style.color = '#111111';
            else if (el.classList.contains('is-hybrid') || el.classList.contains('is-custom')) label.style.color = '#c8a96e';
            else label.style.color = '#ffffff';
            label.style.background = 'transparent';
            label.style.backgroundColor = 'transparent';
            label.style.position = 'relative';
            label.style.zIndex = '2';
        }
    });
};

const captureScaleFor = (element) => {
    const height = Math.max(element.scrollHeight, element.offsetHeight, 1);
    const width = Math.max(element.scrollWidth, element.offsetWidth, 1);
    const scale = Math.min(2, MAX_CANVAS_EDGE / width, MAX_CANVAS_EDGE / height);
    return Math.max(1, Number(scale.toFixed(2)));
};

const captureSheet = async (element) => {
    if (!element) throw new Error('Quotation layout is not ready');
    await Promise.all([...element.querySelectorAll('img')].map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
        });
    }));
    const prevWidth = element.style.width;
    const prevMax = element.style.maxWidth;
    element.style.width = '794px';
    element.style.maxWidth = '794px';
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    try {
        return await html2canvas(element, {
            scale: captureScaleFor(element),
            useCORS: true,
            backgroundColor: '#ffffff',
            logging: false,
            imageTimeout: 15000,
            windowWidth: 794,
            onclone: flattenCloneColors,
        });
    } catch (err) {
        throw new Error(err?.message || 'Could not capture the quotation for export');
    } finally {
        element.style.width = prevWidth;
        element.style.maxWidth = prevMax;
    }
};

const isQuietRow = (ctx, y, width) => {
    const safeY = Math.max(0, Math.min(y, ctx.canvas.height - 1));
    const data = ctx.getImageData(0, safeY, width, 1).data;
    let dark = 0;
    let samples = 0;
    for (let x = 0; x < width; x += 2) {
        samples += 1;
        const i = x * 4;
        if (data[i] < 248 || data[i + 1] < 248 || data[i + 2] < 248) dark += 1;
    }
    return samples ? dark / samples < 0.012 : true;
};

const findBreakY = (ctx, startY, idealEnd, canvasHeight) => {
    const width = ctx.canvas.width;
    if (idealEnd >= canvasHeight - 2) return canvasHeight;
    const needBand = 5;
    const minY = startY + Math.max(80, Math.floor((idealEnd - startY) * 0.72));
    let band = 0;
    let lastGapEnd = 0;
    const limit = Math.min(idealEnd, canvasHeight - 1);
    for (let y = limit; y > minY; y -= 1) {
        if (isQuietRow(ctx, y, width)) {
            band += 1;
            if (band >= needBand) return Math.min(canvasHeight, y + band);
        } else {
            if (band >= 4) lastGapEnd = y + band;
            band = 0;
        }
    }
    if (lastGapEnd > startY + 24) return lastGapEnd;
    return Math.max(minY, limit - 24);
};

const sliceCanvas = (canvas, startY, endY) => {
    const height = Math.max(1, Math.ceil(endY - startY));
    const page = document.createElement('canvas');
    page.width = canvas.width;
    page.height = height;
    const ctx = page.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, page.width, page.height);
    ctx.drawImage(canvas, 0, startY, canvas.width, height, 0, 0, canvas.width, height);
    return page;
};

const pageSlices = (canvas, pageHeightPx) => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const slices = [];
    let startY = 0;
    while (startY < canvas.height - 1) {
        const remaining = canvas.height - startY;
        if (remaining <= pageHeightPx + 8) {
            slices.push(sliceCanvas(canvas, startY, canvas.height));
            break;
        }
        const idealEnd = startY + pageHeightPx;
        let endY = findBreakY(ctx, startY, idealEnd, canvas.height);
        if (endY <= startY + 16) endY = Math.min(startY + pageHeightPx, canvas.height);
        slices.push(sliceCanvas(canvas, startY, endY));
        startY = endY;
    }
    return slices;
};

const measureHeaderPx = (element, canvas) => {
    const headerEl = element.querySelector('.quote-letterhead');
    const sourceHeight = Math.max(element.scrollHeight, element.offsetHeight, 1);
    const scale = canvas.height / sourceHeight;
    if (!headerEl) return { start: 0, end: 0 };
    const elRect = element.getBoundingClientRect();
    const headerRect = headerEl.getBoundingClientRect();
    const end = Math.max(1, Math.round((headerRect.bottom - elRect.top) * scale));
    return { start: 0, end: Math.min(canvas.height, end) };
};

export const downloadQuotePdf = async (element, quote) => {
    const canvas = await captureSheet(element);
    const { start: headerStart, end: headerEnd } = measureHeaderPx(element, canvas);
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const usableWidth = A4_WIDTH_MM - PDF_MARGIN_MM * 2;
    const pxToMm = usableWidth / canvas.width;

    const hasHeader = headerEnd > headerStart + 4;
    const headerSlice = hasHeader ? sliceCanvas(canvas, headerStart, headerEnd) : null;
    let headerMm = headerSlice ? headerSlice.height * pxToMm : 0;
    if (headerMm > MAX_HEADER_MM) headerMm = MAX_HEADER_MM;

    const bodyMm = A4_HEIGHT_MM - PDF_MARGIN_MM * 2 - headerMm - (headerSlice ? PDF_HEADER_GAP_MM : 0) - PDF_FOOTER_MM;
    const bodyPx = Math.max(48, Math.floor(bodyMm / pxToMm));
    const bodyStart = hasHeader ? headerEnd : 0;
    const bodyCanvas = bodyStart > 0 ? sliceCanvas(canvas, bodyStart, canvas.height) : canvas;
    const slices = pageSlices(bodyCanvas, bodyPx);
    if (!slices.length) slices.push(bodyCanvas);

    const footerLabel = quote?.quoteNumber ? [quote.quoteNumber] : [];

    slices.forEach((slice, index) => {
        if (index > 0) pdf.addPage('a4', 'p');
        pdf.setFillColor(255, 255, 255);
        pdf.rect(0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, 'F');

        let y = PDF_MARGIN_MM;
        if (headerSlice) {
            const drawHeaderMm = Math.min(headerMm, (headerSlice.height * usableWidth) / headerSlice.width);
            pdf.addImage(
                headerSlice.toDataURL('image/jpeg', 0.95),
                'JPEG',
                PDF_MARGIN_MM,
                y,
                usableWidth,
                drawHeaderMm,
                undefined,
                'FAST',
            );
            y += drawHeaderMm + PDF_HEADER_GAP_MM;
        }

        const sliceMm = Math.min(bodyMm, (slice.height * usableWidth) / slice.width);
        pdf.addImage(
            slice.toDataURL('image/jpeg', 0.93),
            'JPEG',
            PDF_MARGIN_MM,
            y,
            usableWidth,
            sliceMm,
            undefined,
            'FAST',
        );

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(110, 110, 115);
        const pageText = [...footerLabel, `Page ${index + 1} of ${slices.length}`].join('   ·   ');
        pdf.text(pageText, A4_WIDTH_MM / 2, A4_HEIGHT_MM - 7, { align: 'center' });
    });

    pdf.save(quoteFileName(quote, 'pdf'));
};

export const downloadQuoteImage = async (element, quote) => {
    const canvas = await captureSheet(element);
    await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob) {
                reject(new Error('Could not create image'));
                return;
            }
            downloadBlob(blob, quoteFileName(quote, 'png'));
            resolve();
        }, 'image/png');
    });
};

export const formatQuoteShare = (quote) => {
    const url = `${window.location.origin}/admin/quotes/${quote._id}/print`;
    return `AVE Construction quotation ${quote.quoteNumber} — ${quote.clientName} — ${inr(quote.grandTotal)}\n${url}`;
};
