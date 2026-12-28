import { lineAmount } from '../data/packageCatalog';
import logo from '../images/ave.jpeg';

const PACKAGE_LABEL = {
    standard: 'Standard',
    premium: 'Premium',
    luxury: 'Luxury',
    custom: 'Custom',
};

export const inr = (n) =>
    `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const packageLabel = (key) => PACKAGE_LABEL[key] || key || 'Custom';

export const totalsFromItems = (items = [], taxPercent = 0) => {
    const subtotal = Math.round(items.reduce((sum, item) => sum + lineAmount(item), 0) * 100) / 100;
    const tax = Number(taxPercent) || 0;
    const taxAmount = Math.round(subtotal * tax) / 100;
    const grandTotal = Math.round((subtotal + taxAmount) * 100) / 100;
    return { subtotal, taxPercent: tax, taxAmount, grandTotal };
};

const escapeHtml = (value) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

const formatDate = (value) => {
    const date = value ? new Date(value) : new Date();
    if (Number.isNaN(date.getTime())) return new Date().toLocaleDateString('en-IN');
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const groupedItems = (items = []) => {
    const groups = [];
    items.forEach((item) => {
        const category = item.category || 'Other';
        const last = groups[groups.length - 1];
        if (!last || last.category !== category) {
            groups.push({ category, items: [item] });
        } else {
            last.items.push(item);
        }
    });
    return groups;
};

const GOLD = '#c8a96e';
const COMPANY_PHONE = '+91 7676751561';
const COMPANY_EMAIL = 'aveconstructionandinteriors@gmail.com';
const COMPANY_SITE = 'www.aveconstructionandinteriors.com';

const companyLogo = () => {
    const src = logo || '/ave.jpeg';
    if (/^https?:/i.test(src)) return src;
    if (typeof window !== 'undefined' && window.location?.origin) {
        return `${window.location.origin}${src.startsWith('/') ? src : `/${src}`}`;
    }
    return src;
};

const DOC_CSS = `
  @page { size: A4 portrait; margin: 0; }
  html, body { font-family: Arial, Helvetica, sans-serif; color: #1a1a1a; margin: 0; padding: 0; background: #eceae4; }
  .boq-sheet { width: 210mm; max-width: 210mm; min-height: 297mm; margin: 0 auto; padding: 15mm 15mm 22mm 15mm; box-sizing: border-box; background: #fff; }
  .boq-print-table { width: 100%; border-collapse: collapse; }
  .boq-print-table > thead > tr > th,
  .boq-print-table > tbody > tr > td,
  .boq-print-table > tfoot > tr > td { padding: 0; border: none; font-weight: inherit; text-align: left; vertical-align: top; background: #fff; }
  .quote-letterhead { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 0 0 8px; border-bottom: 2px solid ${GOLD}; background: #fff; }
  .quote-letterhead-brand { display: flex; flex-direction: column; align-items: center; width: max-content; }
  .quote-letterhead-brand img { height: 44px; width: auto; display: block; }
  .quote-letterhead-site { margin-top: 2px; font-size: 12px; line-height: 1.25; color: #555; text-align: center; white-space: nowrap; }
  .quote-letterhead-meta { text-align: left; font-size: 11px; line-height: 1.4; color: #111; flex: 0 0 auto; }
  .quote-letterhead-title { color: ${GOLD}; font-weight: 800; letter-spacing: 0.12em; font-size: 11px; }
  .boq-doc { max-width: none; margin: 0; padding: 12px 0 0; }
  .boq-client { width: 100%; border-collapse: collapse; margin: 0 0 14px; font-size: 13px; }
  .boq-client td { padding: 5px 8px 5px 0; vertical-align: top; }
  .boq-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 12px; }
  .boq-table col.col-sno { width: 7%; }
  .boq-table col.col-desc { width: 29%; }
  .boq-table col.col-pkg { width: 12%; }
  .boq-table col.col-unit { width: 8%; }
  .boq-table col.col-qty { width: 8%; }
  .boq-table col.col-area { width: 9%; }
  .boq-table col.col-rate { width: 13%; }
  .boq-table col.col-amt { width: 14%; }
  .boq-table th { background: #111; color: #fff; padding: 8px 5px; font-weight: 700; vertical-align: middle; }
  .boq-table td { border-bottom: 1px solid #e8e0d5; padding: 7px 5px; vertical-align: top; }
  .boq-table th.desc, .boq-table td.desc { text-align: left; word-wrap: break-word; overflow-wrap: anywhere; }
  .boq-table th.num, .boq-table td.num { text-align: right; white-space: nowrap; }
  .boq-table th.ctr, .boq-table td.ctr { text-align: center; white-space: nowrap; }
  .boq-cat td { background: #f7f1e6; font-weight: 800; letter-spacing: 0.04em; text-align: left; }
  .boq-totals { width: 320px; margin-left: auto; margin-top: 16px; border-collapse: collapse; font-size: 13px; }
  .boq-totals td { padding: 6px 8px; }
  .boq-totals .num { text-align: right; white-space: nowrap; }
  .boq-totals .grand { font-weight: 800; font-size: 15px; border-top: 2px solid #111; }
  .notes { margin-top: 22px; font-size: 12px; color: #444; }
  .sign { margin-top: 48px; display: flex; justify-content: space-between; font-size: 12px; }
  .sign div { min-width: 220px; border-top: 1px solid #999; padding-top: 8px; text-align: center; }
  .quote-page-gutter { display: none; }
  @media print {
    html, body { background: #fff; padding: 0; margin: 0; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    .boq-sheet { width: auto; max-width: none; min-height: 0; margin: 0; padding: 0; box-shadow: none; }
    .quote-letterhead { padding: 14mm 15mm 8px 15mm; }
    .boq-print-table > tbody > tr > td { padding: 8px 15mm 0 15mm; }
    .boq-print-table > thead { display: table-header-group; }
    .boq-print-table > tfoot, .quote-page-gutter { display: table-footer-group; }
    .quote-page-gutter td { height: 10mm; padding: 0 15mm; }
    .boq-table tr, .boq-client tr, .notes p, .sign { break-inside: avoid; page-break-inside: avoid; }
  }
`;

export const buildBoqBody = (boq = {}) => {
    const items = boq.items || [];
    const { subtotal, taxPercent, taxAmount, grandTotal } = totalsFromItems(items, boq.taxPercent);
    const quoteNo = boq._id ? String(boq._id).slice(-6).toUpperCase() : 'DRAFT';
    let serial = 0;
    const rows = groupedItems(items).map((group) => {
        const head = `<tr class="boq-cat"><td colspan="8">${escapeHtml(group.category)}</td></tr>`;
        const lines = group.items.map((item) => {
            serial += 1;
            return `<tr>
              <td class="ctr">${serial}</td>
              <td class="desc">${escapeHtml(item.description).replace(/\n/g, '<br/>')}</td>
              <td class="ctr">${escapeHtml(packageLabel(item.packageKey))}</td>
              <td class="ctr">${escapeHtml(item.unit || '')}</td>
              <td class="num">${item.quantity ?? 0}</td>
              <td class="num">${Number(item.area) > 0 ? item.area : '—'}</td>
              <td class="num">${inr(item.rate)}</td>
              <td class="num">${inr(lineAmount(item))}</td>
            </tr>`;
        }).join('');
        return head + lines;
    }).join('');

    return `
    <div class="boq-sheet">
    <table class="boq-print-table">
      <thead>
        <tr><th>
          <div class="quote-letterhead">
            <div class="quote-letterhead-brand">
              <img src="${companyLogo()}" alt="" />
              <div class="quote-letterhead-site">${COMPANY_SITE}</div>
            </div>
            <div class="quote-letterhead-meta">
              <div class="quote-letterhead-title">PACKAGE BOQ</div>
              <div><strong>No:</strong> AVE-${escapeHtml(quoteNo)}</div>
              <div><strong>Date:</strong> ${escapeHtml(formatDate(boq.updatedAt || boq.createdAt))}</div>
              <div>${COMPANY_PHONE}</div>
              <div>${COMPANY_EMAIL}</div>
            </div>
          </div>
        </th></tr>
      </thead>
      <tbody>
        <tr><td>
          <div class="boq-doc">
      <table class="boq-client">
        <tr><td style="width:33%"><strong>Client:</strong> ${escapeHtml(boq.clientName || '')}</td>
            <td style="width:33%"><strong>Package:</strong> ${escapeHtml(packageLabel(boq.basePackage))}</td>
            <td><strong>Plot / area:</strong> ${escapeHtml(boq.plotSize || '—')}</td></tr>
        <tr><td colspan="3"><strong>Location:</strong> ${escapeHtml(boq.location || '—')}</td></tr>
      </table>
      <table class="boq-table">
        <colgroup>
          <col class="col-sno"/>
          <col class="col-desc"/>
          <col class="col-pkg"/>
          <col class="col-unit"/>
          <col class="col-qty"/>
          <col class="col-area"/>
          <col class="col-rate"/>
          <col class="col-amt"/>
        </colgroup>
        <thead>
          <tr>
            <th class="ctr">S.No</th>
            <th class="desc">Description</th>
            <th class="ctr">Package</th>
            <th class="ctr">Unit</th>
            <th class="num">Qty</th>
            <th class="num">Area</th>
            <th class="num">Rate</th>
            <th class="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${rows || '<tr><td colspan="8">No items added.</td></tr>'}
        </tbody>
      </table>
      <table class="boq-totals">
        <tr><td>Subtotal</td><td class="num">${inr(subtotal)}</td></tr>
        <tr><td>Tax (${taxPercent}%)</td><td class="num">${inr(taxAmount)}</td></tr>
        <tr class="grand"><td>Grand Total</td><td class="num">${inr(grandTotal)}</td></tr>
      </table>
      <div class="notes">
        ${boq.notes ? `<p><strong>Notes:</strong> ${escapeHtml(boq.notes).replace(/\n/g, '<br/>')}</p>` : ''}
        <p>Amount is Qty × Area × Rate when Area is entered; otherwise Qty × Rate. Rates may be filled by AVE as applicable. This quotation is based on selected turnkey package specifications and can mix items from Standard, Premium and Luxury packages.</p>
      </div>
      <div class="sign">
        <div>Client signature</div>
        <div>For AVE Construction and Interiors</div>
      </div>
          </div>
        </td></tr>
      </tbody>
      <tfoot class="quote-page-gutter">
        <tr><td><div style="height:10mm"></div></td></tr>
      </tfoot>
    </table>
    </div>`;
};

export const buildBoqHtml = (boq) => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title> </title>
  <style>${DOC_CSS}</style>
</head>
<body>${buildBoqBody(boq)}</body>
</html>`;

const fileBase = (boq) =>
    `AVE-BOQ-${(boq.clientName || 'client').replace(/[^\w]+/g, '-')}-${(boq._id || 'draft').toString().slice(-6)}`;

export const printBoqDocument = (boq) => {
    const frame = window.open('', '_blank');
    if (!frame) return false;
    frame.document.write(buildBoqHtml(boq));
    frame.document.close();
    frame.focus();
    setTimeout(() => frame.print(), 250);
    return true;
};

export const downloadBoqWord = (boq) => {
    const blob = new Blob(['\ufeff', buildBoqHtml(boq)], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileBase(boq)}.doc`;
    a.click();
    URL.revokeObjectURL(url);
};

export const downloadBoqCsv = (boq) => {
    const header = ['S.No', 'Category', 'Description', 'Package', 'Unit', 'Qty', 'Area', 'Rate', 'Amount'];
    const rows = (boq.items || []).map((item, i) => [
        i + 1,
        `"${String(item.category || '').replace(/"/g, '""')}"`,
        `"${String(item.description || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
        packageLabel(item.packageKey),
        item.unit || '',
        item.quantity ?? 0,
        item.area ?? 0,
        item.rate ?? 0,
        lineAmount(item),
    ]);
    const { subtotal, taxPercent, taxAmount, grandTotal } = totalsFromItems(boq.items, boq.taxPercent);
    rows.push([]);
    rows.push(['', '', 'Subtotal', '', '', '', '', '', subtotal]);
    rows.push(['', '', `Tax (${taxPercent}%)`, '', '', '', '', '', taxAmount]);
    rows.push(['', '', 'Grand Total', '', '', '', '', '', grandTotal]);
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileBase(boq)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};
