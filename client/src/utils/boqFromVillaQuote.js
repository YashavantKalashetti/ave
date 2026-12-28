import { itemsFromPackage, makeLineFromCatalog, withLineIds } from '../data/packageCatalog';
import { calculateVillaQuote, defaultTiers } from './villaQuoteEngine';

const stripHtml = (value) =>
    String(value || '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

const calcFromQuote = (quote = {}) => calculateVillaQuote({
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
    extraWorks: quote.extraWorks || [],
});

const pricedLine = (row, fallbackCategory) => {
    const [category, rowStr] = String(row.id || '').split('::');
    const rowIndex = Number(rowStr);
    const created = row.tier && row.tier !== 'custom'
        ? makeLineFromCatalog(category, rowIndex, row.tier)
        : null;
    const qty = Number(row.qty);
    const rate = Number(row.itemRate);
    return {
        id: created?.id || `from-${row.id || Math.random().toString(36).slice(2, 8)}`,
        category: created?.category || category || fallbackCategory || 'Other',
        rowIndex: created?.rowIndex ?? (Number.isFinite(rowIndex) ? rowIndex : -1),
        packageKey: created?.packageKey || row.tier || 'custom',
        description: created?.description || row.text || '',
        unit: created?.unit || 'LS',
        quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
        area: 0,
        rate: Number.isFinite(rate) ? rate : (Number(row.amount) || 0),
        custom: Boolean(created ? row.custom : true),
    };
};

export const boqFromVillaQuote = (quote = {}) => {
    const pkg = ['standard', 'premium', 'luxury'].includes(quote.basePackage)
        ? quote.basePackage
        : 'premium';
    const calc = calcFromQuote(quote);
    const items = [];

    (calc.breakdown || []).forEach((group) => {
        (group.included || []).forEach((row) => {
            if (!row.text && !row.amount) return;
            items.push(pricedLine(row, group.name));
        });
    });

    if (!items.length) items.push(...itemsFromPackage(pkg));

    if (calc.wallLength > 0) {
        items.push({
            id: `from-wall-${Date.now()}`,
            category: 'Other / Extra work',
            rowIndex: -1,
            packageKey: 'custom',
            description: `Compound wall${calc.wallHeight ? ` — ${calc.wallHeight} ft height` : ''}`,
            unit: 'Rft',
            quantity: calc.wallLength,
            area: calc.wallHeight,
            rate: calc.wallRate,
            custom: true,
        });
    }

    const area = Number(calc.builtUpArea) || 0;
    const quoteNo = quote.quoteNumber ? `From quotation ${quote.quoteNumber}.` : '';
    const notes = [quoteNo, stripHtml(quote.notes)].filter(Boolean).join('\n');

    return {
        title: quote.quoteTitle || 'BOQ / Quotation',
        clientName: quote.clientName || '',
        clientPhone: quote.contactNumber || '',
        clientEmail: quote.email || '',
        location: quote.siteLocation || '',
        plotSize: area ? `${area.toLocaleString('en-IN')} sft` : '',
        notes,
        basePackage: pkg,
        taxPercent: 0,
        status: quote.status === 'sent' ? 'sent' : 'draft',
        items: withLineIds(items),
    };
};
