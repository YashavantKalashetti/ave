import * as XLSX from 'xlsx';
import { quoteFileName } from './villaQuoteExport';

export const GOLD = '#C9A227';
export const BLACK = '#111111';

export const INTERIOR_UNITS = ['Sq.ft', 'Sq.m', 'R.ft', 'Nos', 'Set', 'Pair', 'Running ft', 'Lump Sum'];

export const INTERIOR_PACKAGES = [
    { key: 'standard', label: 'STANDARD', color: '#4a7c59' },
    { key: 'premium', label: 'PREMIUM', color: GOLD },
    { key: 'luxury', label: 'LUXURY', color: '#8b1a1a' },
];

export const INTERIOR_CATEGORIES = [
    'Living Room',
    'Bedroom',
    'Modular Kitchen',
    'Puja Room',
    'Dining Area',
    'Bathroom',
    'Utility',
    'Common / General Works',
];

export const INTERIOR_ROOMS = [
    { key: 'Living Room', category: 'Living Room' },
    { key: 'Master Bedroom', category: 'Bedroom' },
    { key: 'Bedroom 2', category: 'Bedroom' },
    { key: 'Bedroom 3', category: 'Bedroom' },
    { key: 'Kitchen', category: 'Modular Kitchen' },
    { key: 'Dining', category: 'Dining Area' },
    { key: 'Puja', category: 'Puja Room' },
    { key: 'Utility', category: 'Utility' },
    { key: 'Bathroom', category: 'Bathroom' },
    { key: 'Common Areas', category: 'Common / General Works' },
];

export const PROJECT_TYPES = ['Residential', 'Villa', 'Apartment', 'Office', 'Commercial', 'Showroom', 'Other'];

export const DEFAULT_CATALOG = {
    materials: ['MR Grade Plywood', 'BWR Grade Plywood', 'BWP Grade Plywood', 'MDF', 'HDHMR', 'Bison Panel', 'Solid Wood', 'Teak', 'Glass'],
    brands: ['Century', 'Greenply', 'Kitply', 'Sonear', 'Merino', 'Greenlam', 'Other'],
    finishes: ['Laminate', 'Acrylic', 'PU', 'Veneer', 'Membrane', 'Glass', 'Duco', 'Texture Paint'],
    hardware: ['Standard', 'Hettich', 'Häfele', 'Blum', 'EBCO', 'Godrej'],
    thicknesses: ['6mm', '8mm', '12mm', '16mm', '18mm', '25mm'],
    colours: ['As per approved shade', 'White', 'Walnut', 'Oak', 'Grey', 'Black', 'Custom'],
};

export const uniqueList = (...groups) => {
    const seen = new Set();
    const out = [];
    groups.forEach((group) => {
        (group || []).forEach((value) => {
            const text = String(value || '').trim();
            if (!text) return;
            const key = text.toLowerCase();
            if (seen.has(key)) return;
            seen.add(key);
            out.push(text);
        });
    });
    return out;
};

export const catalogOptionsFor = (master, settings) => {
    const libs = settings?.libraries || {};
    const pick = (itemList, libList, fallback) => {
        const fromItem = uniqueList(itemList);
        if (fromItem.length) return fromItem;
        return uniqueList(libList, fallback);
    };
    return {
        materials: pick(master?.materials, libs.materialTypes, DEFAULT_CATALOG.materials),
        brands: pick(master?.brands, libs.brands, DEFAULT_CATALOG.brands),
        finishes: pick(master?.finishes, libs.finishes, DEFAULT_CATALOG.finishes),
        hardware: pick(master?.hardware, libs.hardwareBrands, DEFAULT_CATALOG.hardware),
        thicknesses: uniqueList(libs.thicknesses, DEFAULT_CATALOG.thicknesses),
        colours: uniqueList(libs.colours, DEFAULT_CATALOG.colours),
    };
};

export const findInteriorMaster = (masters, item) => (
    (masters || []).find((row) => String(row._id) === String(item?.masterId))
    || (masters || []).find((row) => row.category === item?.category && row.name === item?.name)
);

export const applyCatalogMaterial = (item, master, material) => {
    const next = { ...item, material };
    if (!master?.packages) return next;
    const matchKey = ['standard', 'premium', 'luxury'].find((key) => {
        const specMaterial = master.packages?.[key]?.material || '';
        return specMaterial.toLowerCase() === String(material || '').toLowerCase();
    });
    if (!matchKey) return next;
    const spec = master.packages[matchKey] || {};
    return {
        ...next,
        specification: spec.specification || next.specification,
        finish: spec.finish || next.finish,
        hardware: spec.hardware || next.hardware,
        thickness: spec.thickness || next.thickness,
        brand: spec.brand || next.brand,
        materialRate: spec.materialRate ?? next.materialRate,
        labourRate: spec.labourRate ?? next.labourRate,
    };
};

export const TERM_FIELDS = [
    { key: 'paymentSchedule', label: 'Payment schedule' },
    { key: 'materialSpecifications', label: 'Material specifications' },
    { key: 'warranty', label: 'Warranty' },
    { key: 'projectTimeline', label: 'Project timeline' },
    { key: 'designRevisions', label: 'Design revisions' },
    { key: 'scopeOfWork', label: 'Scope of work' },
    { key: 'exclusions', label: 'Exclusions' },
    { key: 'clientResponsibilities', label: 'Client responsibilities' },
    { key: 'priceValidity', label: 'Price validity' },
    { key: 'gst', label: 'GST' },
    { key: 'variation', label: 'Variation / additional work' },
];

export const money = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const inr = (n) =>
    `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export const isBillable = (item) => {
    if (!item) return false;
    if (item.status === 'excluded') return false;
    if (item.status === 'optional' && !item.optionalSelected) return false;
    return true;
};

export const parseSize = (value) => {
    if (value === undefined || value === null || value === '') return 0;
    const direct = Number(value);
    if (Number.isFinite(direct) && direct >= 0) return direct;
    const parts = String(value).split(/[x×*]/i).map((part) => Number(part.trim())).filter((n) => Number.isFinite(n));
    if (parts.length >= 2) return parts.reduce((sum, n) => sum * n, 1);
    return 0;
};

export const measureSize = (item = {}) => {
    const fromSize = parseSize(item.size);
    if (fromSize > 0) return fromSize;
    const length = Number(item.length) || 0;
    const width = Number(item.width) || 0;
    if (length > 0 && width > 0) return money(length * width);
    return Number(item.quantity) || 0;
};

export const lineAmounts = (item = {}) => {
    const size = measureSize(item);
    const materialRate = Number(item.materialRate) || 0;
    const labourRate = Number(item.labourRate) || 0;
    const combinedRate = money(materialRate + labourRate);
    const materialAmount = money(size * materialRate);
    const labourAmount = money(size * labourRate);
    const base = money(size * combinedRate);
    const discountValue = item.discountType === 'percent'
        ? money(base * (Number(item.discount) || 0) / 100)
        : money(Number(item.discount) || 0);
    return {
        qty: size,
        size,
        materialRate,
        labourRate,
        combinedRate,
        materialAmount,
        labourAmount,
        discountAmount: discountValue,
        total: money(Math.max(0, base - discountValue)),
    };
};

export const totalsFromQuote = (quote = {}) => {
    const items = quote.items || [];
    const billable = items.filter(isBillable);
    const roomTotals = {};
    const categoryTotals = {};
    billable.forEach((item) => {
        const amt = lineAmounts(item);
        const room = item.room || 'Unassigned';
        const cat = item.category || 'Other';
        roomTotals[room] = money((roomTotals[room] || 0) + amt.total);
        categoryTotals[cat] = money((categoryTotals[cat] || 0) + amt.total);
    });
    const subtotal = money(billable.reduce((sum, item) => sum + lineAmounts(item).total, 0));
    const discount = quote.discountType === 'percent'
        ? money(subtotal * (Number(quote.discountValue) || 0) / 100)
        : money(Number(quote.discountValue) || 0);
    const taxable = money(Math.max(0, subtotal - discount));
    const gstPercent = Number(quote.gstPercent) || 0;
    const gstAmount = money(taxable * gstPercent / 100);
    const grandTotal = money(taxable + gstAmount);
    const payments = (quote.paymentSchedule || []).map((row) => ({
        ...row,
        amount: row.amountType === 'fixed'
            ? money(row.amount)
            : money(grandTotal * (Number(row.percent) || 0) / 100),
    }));
    return { roomTotals, categoryTotals, subtotal, discount, taxable, gstPercent, gstAmount, grandTotal, payments };
};

export const lineFromMaster = (master, packageKey, room) => {
    const spec = master.packages?.[packageKey] || {};
    return {
        masterId: master._id || '',
        category: master.category,
        room,
        name: master.name,
        description: master.description || spec.specification || '',
        material: spec.material || '',
        brand: spec.brand || '',
        model: spec.model || '',
        specification: spec.specification || '',
        finish: spec.finish || '',
        hardware: spec.hardware || '',
        thickness: spec.thickness || '',
        colour: spec.colour || '',
        size: spec.size || 1,
        unit: master.unit || 'Sq.ft',
        quantity: 1,
        length: 0,
        width: 0,
        height: 0,
        materialRate: spec.materialRate || 0,
        labourRate: spec.labourRate || 0,
        discount: 0,
        discountType: 'fixed',
        gstPercent: 0,
        status: 'included',
        optionalSelected: false,
    };
};

export const applyPackageToLine = (item, master, packageKey) => {
    if (!master) return item;
    const spec = master.packages?.[packageKey] || {};
    return {
        ...item,
        material: spec.material || item.material,
        brand: spec.brand || item.brand,
        finish: spec.finish || item.finish,
        hardware: spec.hardware || item.hardware,
        thickness: spec.thickness || item.thickness,
        specification: spec.specification || item.specification,
        materialRate: spec.materialRate ?? item.materialRate,
        labourRate: spec.labourRate ?? item.labourRate,
    };
};

export const isoDate = (value) => {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toISOString().slice(0, 10);
};

export const displayDate = (value) => {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const downloadInteriorExcel = (quote = {}) => {
    const calc = totalsFromQuote(quote);
    const shown = (quote.items || []).filter((item) => item.status !== 'excluded');
    const rows = [
        ['AVE Construction & Interiors'],
        ['INTERIOR QUOTATION'],
        ['Quote No.', quote.quoteNumber || ''],
        ['Client', quote.clientName || ''],
        ['Project', quote.projectName || ''],
        ['Location', quote.siteLocation || ''],
        [],
        ['Sr.', 'Area', 'Item', 'Specification', 'Unit', 'Qty', 'Rate', 'Amount'],
        ...shown.map((item, index) => {
            const amt = lineAmounts(item);
            return [
                index + 1,
                item.room || '',
                item.name || '',
                [item.specification, item.material, item.brand, item.finish, item.hardware].filter(Boolean).join(' · '),
                item.unit || '',
                amt.size,
                amt.combinedRate,
                amt.total,
            ];
        }),
        [],
        ['', '', '', '', '', '', 'Subtotal', calc.subtotal],
        ['', '', '', '', '', '', 'Discount', calc.discount],
        ['', '', '', '', '', '', `GST ${calc.gstPercent}%`, calc.gstAmount],
        ['', '', '', '', '', '', 'Grand Total', calc.grandTotal],
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Interior BOQ');
    XLSX.writeFile(wb, quoteFileName(quote, 'xlsx'));
};
