import { CATEGORY_ROWS } from '../data/packageCatalog';

export const GOLD = '#C9A227';
export const BLACK = '#111111';

export const TIER_RATES = {
    standard: 2100,
    premium: 2600,
    luxury: 3100,
};

export const WALL_RATE = 450;

export const defaultPackageRates = () => ({
    standard: TIER_RATES.standard,
    premium: TIER_RATES.premium,
    luxury: TIER_RATES.luxury,
});

export const resolvePackageRates = (custom = {}) => ({
    standard: Number(custom.standard ?? custom.standardRate ?? TIER_RATES.standard) || 0,
    premium: Number(custom.premium ?? custom.premiumRate ?? TIER_RATES.premium) || 0,
    luxury: Number(custom.luxury ?? custom.luxuryRate ?? TIER_RATES.luxury) || 0,
});

export const resolveWallRate = (value) => {
    const rate = Number(value);
    return Number.isFinite(rate) && rate >= 0 ? rate : WALL_RATE;
};

export const TIERS = [
    { key: 'standard', label: 'STANDARD', color: '#4a7c59', rate: 2100, tagline: '₹2,100 / sq.ft' },
    { key: 'premium', label: 'PREMIUM', color: GOLD, rate: 2600, tagline: '₹2,600 / sq.ft' },
    { key: 'luxury', label: 'LUXURY', color: '#8b1a1a', rate: 3100, tagline: '₹3,100 / sq.ft' },
];

export const QUOTE_CATEGORIES = [
    { key: 'design', name: 'Design & Drawing', weight: 0.03, catalog: ['Design & Drawing'] },
    { key: 'elevation', name: 'Elevation', weight: 0.07, catalog: ['Elevation'] },
    { key: 'core', name: 'Core Construction Materials', weight: 0.45, catalog: ['Core Construction Materials'] },
    { key: 'flooring', name: 'Flooring & Wall Tiling', weight: 0.12, catalog: ['Flooring & Wall Tiling'] },
    { key: 'painting', name: 'Painting', weight: 0.06, catalog: ['Painting'] },
    { key: 'electricals', name: 'Electricals', weight: 0.07, catalog: ['Electricals'] },
    { key: 'plumbing', name: 'Plumbing', weight: 0.04, catalog: ['Plumbing'] },
    { key: 'doors', name: 'Doors & Windows', weight: 0.10, catalog: ['Doors & Windows'] },
    { key: 'kitchen', name: 'Kitchen & Bathroom Fixtures', weight: 0.04, catalog: ['Kitchen & Bathroom Fixtures'] },
    { key: 'warranty', name: 'Warranty, Site Audit & Govt Sanction Assistance', weight: 0.02, catalog: ['Warranty & Site Audit', 'Govt Sanction Assistance'] },
];

export const PAYMENT_TERMS = [
    'Payments shall be released stage-wise based on actual work completion.',
    'The next stage of work shall commence after receipt of the payment due for the completed stage.',
    'Any additional work, client-requested changes or upgrades outside the agreed scope shall be charged separately.',
    'Material selection and specifications shall be as per the approved quotation and agreement.',
    'Final 5% payment shall be payable upon completion of finishing works and before project handover.',
];

export const BANK_DETAIL_FIELDS = [
    { key: 'accountName', label: 'Account Name' },
    { key: 'bankName', label: 'Bank Name' },
    { key: 'accountNumber', label: 'Account Number' },
    { key: 'ifsc', label: 'IFSC Code' },
    { key: 'branch', label: 'Branch' },
    { key: 'upi', label: 'UPI ID' },
];

export const defaultBankDetails = () => ({
    accountName: 'AVE CONSTRUCTION AND INTERIORS',
    bankName: '',
    accountNumber: '',
    ifsc: '',
    branch: '',
    upi: '',
});

export const defaultShowBankFields = () => {
    const flags = {};
    BANK_DETAIL_FIELDS.forEach((field) => { flags[field.key] = true; });
    return flags;
};

export const visibleBankFields = (bankDetails = {}, showBankFields = {}) => {
    const bank = { ...defaultBankDetails(), ...(bankDetails || {}) };
    return BANK_DETAIL_FIELDS.filter((field) => {
        const ticked = showBankFields?.[field.key] !== false;
        const value = String(bank[field.key] || '').trim();
        return ticked && value.length > 0;
    }).map((field) => ({ ...field, value: String(bank[field.key] || '').trim() }));
};

export const PAYMENT_STAGES = [
    { name: 'Booking Amount / Advance', percent: 10 },
    { name: 'Foundation & Plinth Level', percent: 15 },
    { name: 'Ground Floor Slab Casting', percent: 20 },
    { name: 'First Floor Slab / Brickwork', percent: 20 },
    { name: 'Plastering & Wiring Work', percent: 15 },
    { name: 'Flooring & Tiling Stage', percent: 10 },
    { name: 'Painting, Fixtures & Final Handover', percent: 10 },
];

export const defaultPaymentPercents = () => PAYMENT_STAGES.map((stage) => stage.percent);

export const defaultPaymentStages = () => PAYMENT_STAGES.map((stage, index) => ({
    id: `stage-${index}`,
    name: stage.name,
    amountType: 'percent',
    percent: stage.percent,
    amount: 0,
    extra: false,
}));

export const emptyExtraPayment = () => ({
    id: `extra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    amountType: 'fixed',
    percent: 0,
    amount: 0,
    extra: true,
});

export const hydratePaymentStages = (quote = {}) => {
    if (Array.isArray(quote.paymentStages) && quote.paymentStages.length) {
        return quote.paymentStages;
    }
    const percents = resolvePaymentPercents(
        quote.paymentPercents
        || (quote.payments || []).filter((row) => !row.extra).map((row) => row.percent),
    );
    const names = quote.paymentStageNames || [];
    const stages = PAYMENT_STAGES.map((stage, index) => ({
        id: `stage-${index}`,
        name: names[index] || quote.payments?.[index]?.name || stage.name,
        amountType: 'percent',
        percent: percents[index],
        amount: 0,
        extra: false,
    }));
    return [...stages, ...(quote.extraPayments || [])];
};

export const resolvePaymentPercents = (paymentPercents = []) => (
    PAYMENT_STAGES.map((stage, index) => {
        if (paymentPercents[index] === undefined || paymentPercents[index] === '') return stage.percent;
        const percent = Number(paymentPercents[index]);
        if (!Number.isFinite(percent) || percent < 0) return stage.percent;
        return percent;
    })
);

export const resolvePaymentRows = (paymentStages = [], extraPayments = [], paymentPercents = [], grandTotal = 0) => {
    const source = (paymentStages || []).length
        ? paymentStages
        : [
            ...PAYMENT_STAGES.map((stage, index) => ({
                id: `stage-${index}`,
                name: stage.name,
                amountType: 'percent',
                percent: resolvePaymentPercents(paymentPercents)[index],
                amount: 0,
                extra: false,
            })),
            ...(extraPayments || []),
        ];
    return source.map((row, index) => {
        const amountType = row.amountType === 'fixed' ? 'fixed' : 'percent';
        const percent = Number(row.percent);
        const storedAmount = Number(row.amount);
        const amount = amountType === 'fixed'
            ? money(Number.isFinite(storedAmount) ? storedAmount : 0)
            : money(grandTotal * (Number.isFinite(percent) ? percent : 0) / 100);
        return {
            id: row.id || `stage-${index}`,
            name: String(row.name || '').trim() || (row.extra ? 'Upgrade / Extra work' : `Stage ${index + 1}`),
            extra: Boolean(row.extra),
            amountType,
            percent: amountType === 'percent' && Number.isFinite(percent) ? percent : 0,
            amount,
        };
    });
};

export const money = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const inr = (n) =>
    `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export const inrDec = (n) =>
    `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const defaultTiers = (packageKey = 'premium') => {
    const tiers = {};
    QUOTE_CATEGORIES.forEach((cat) => { tiers[cat.key] = packageKey; });
    return tiers;
};

export const defaultCategoryWeights = () => {
    const weights = {};
    QUOTE_CATEGORIES.forEach((cat) => { weights[cat.key] = Math.round(cat.weight * 100); });
    return weights;
};

export const defaultShowCategoryWeights = () => {
    const flags = {};
    QUOTE_CATEGORIES.forEach((cat) => { flags[cat.key] = true; });
    return flags;
};

export const resolveCategoryWeight = (cat, categoryWeights = {}) => {
    if (categoryWeights[cat.key] === undefined || categoryWeights[cat.key] === '') return cat.weight;
    const percent = Number(categoryWeights[cat.key]);
    if (!Number.isFinite(percent) || percent < 0) return cat.weight;
    return percent / 100;
};

export const categoryLineItems = (catalogKeys = []) => {
    const items = [];
    (catalogKeys || []).forEach((name) => {
        (CATEGORY_ROWS[name] || []).forEach((row, rowIndex) => {
            items.push({
                id: `${name}::${rowIndex}`,
                catalog: name,
                rowIndex,
                standard: row.standard || null,
                premium: row.premium || null,
                luxury: row.luxury || null,
            });
        });
    });
    return items;
};

export const defaultLineSelections = (packageKey = 'premium') => {
    const selections = {};
    QUOTE_CATEGORIES.forEach((cat) => {
        categoryLineItems(cat.catalog).forEach((item) => {
            selections[item.id] = item[packageKey] ? packageKey : 'off';
        });
    });
    return selections;
};

export const applyPackageToCategoryLines = (catalogKeys, packageKey, selections = {}) => {
    const next = { ...selections };
    categoryLineItems(catalogKeys).forEach((item) => {
        next[item.id] = packageKey === 'off' || !item[packageKey] ? 'off' : packageKey;
    });
    return next;
};

export const inferCategoryTier = (catalogKeys, selections = {}) => {
    const items = categoryLineItems(catalogKeys);
    if (!items.length) return 'off';
    const active = items.map((item) => selections[item.id] || 'off').filter((tier) => tier !== 'off');
    if (!active.length) return 'off';
    const unique = [...new Set(active)];
    if (unique.length > 1) return 'hybrid';
    const fullyOn = items.every((item) => {
        const selected = selections[item.id] || 'off';
        if (!item[unique[0]]) return selected === 'off';
        return selected === unique[0];
    });
    return fullyOn ? unique[0] : 'hybrid';
};

export const allSameTier = (tiers = {}) => {
    const values = QUOTE_CATEGORIES.map((cat) => tiers[cat.key] || 'premium');
    if (values.some((value) => value === 'off' || value === 'hybrid')) return 'hybrid';
    return values.every((v) => v === values[0]) ? values[0] : 'hybrid';
};

export const resolveLineSelections = (categoryTiers = {}, lineSelections = {}) => {
    if (lineSelections && Object.keys(lineSelections).length) {
        return { ...defaultLineSelections('premium'), ...lineSelections };
    }
    let resolved = {};
    QUOTE_CATEGORIES.forEach((cat) => {
        const tier = categoryTiers[cat.key] || 'premium';
        resolved = applyPackageToCategoryLines(cat.catalog, tier === 'hybrid' ? 'premium' : tier, resolved);
    });
    return resolved;
};

export const categorySpecs = (catalogKeys, tier) => {
    const lines = [];
    (catalogKeys || []).forEach((name) => {
        (CATEGORY_ROWS[name] || []).forEach((row) => {
            if (row[tier]) lines.push(row[tier]);
        });
    });
    return lines;
};

export const categoryPreview = (catalogKeys, tier) => categorySpecs(catalogKeys, tier).slice(0, 4);

export const selectionTitle = (selection) => {
    if (selection === 'hybrid') return 'Hybrid Selection';
    if (selection === 'standard') return 'Standard Package';
    if (selection === 'premium') return 'Premium Package';
    if (selection === 'luxury') return 'Luxury Package';
    return 'Package Selection';
};

export const emptyExtraWorkItem = () => ({
    id: `extra-item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    text: '',
    qty: 1,
    rate: 0,
});

export const emptyExtraWork = () => ({
    id: `extra-work-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: 'Other / Extra work',
    items: [emptyExtraWorkItem()],
});

export const CAT_ICONS = {
    design: '📐',
    elevation: '🏠',
    core: '🏗️',
    flooring: '🪟',
    painting: '🎨',
    electricals: '⚡',
    plumbing: '🔧',
    doors: '🚪',
    kitchen: '🚿',
    warranty: '✅',
};

export const calculateVillaQuote = ({
    builtUpArea = 0,
    wallLength = 0,
    wallHeight = 0,
    categoryTiers = {},
    lineSelections = {},
    packageRates = {},
    wallRate = WALL_RATE,
    linePrices = {},
    customLinePrices = {},
    categoryWeights = {},
    lineQty = {},
    lineRate = {},
    paymentPercents = {},
    extraPayments = [],
    paymentStages = [],
    extraWorks = [],
} = {}) => {
    const area = Number(builtUpArea) || 0;
    const length = Number(wallLength) || 0;
    const height = Number(wallHeight) || 0;
    const rates = resolvePackageRates(packageRates);
    const wall = resolveWallRate(wallRate);
    const resolvedLines = resolveLineSelections(categoryTiers, lineSelections);
    const inferredTiers = {};
    const categoryBreakdown = QUOTE_CATEGORIES.map((cat) => {
        const items = categoryLineItems(cat.catalog);
        const selected = items
            .map((item) => ({
                id: item.id,
                catalog: item.catalog,
                tier: resolvedLines[item.id] || 'off',
                text: item[resolvedLines[item.id]] || '',
            }))
            .filter((row) => row.tier !== 'off' && row.text && rates[row.tier] !== undefined)
            .filter((row) => {
                if (!customLinePrices[row.id]) return true;
                const qty = Number(lineQty[row.id]);
                if (!Number.isFinite(qty)) return true;
                return qty > 0;
            });
        const tier = inferCategoryTier(cat.catalog, resolvedLines);
        inferredTiers[cat.key] = tier;
        const weight = resolveCategoryWeight(cat, categoryWeights);
        const avgRate = selected.length
            ? selected.reduce((sum, row) => sum + (Number(rates[row.tier]) || 0), 0) / selected.length
            : 0;
        const categoryPool = area * weight * avgRate;
        const autoShare = selected.length ? categoryPool / selected.length : 0;
        const included = selected.map((row) => {
            const isCustom = Boolean(customLinePrices[row.id]);
            let qty = 1;
            let itemRate = autoShare;
            if (isCustom) {
                const storedQty = Number(lineQty[row.id]);
                qty = Number.isFinite(storedQty) ? storedQty : 1;
                const storedRate = Number(lineRate[row.id]);
                if (Number.isFinite(storedRate)) {
                    itemRate = storedRate;
                } else {
                    const legacy = Number(linePrices[row.id]);
                    itemRate = Number.isFinite(legacy) ? legacy : autoShare;
                    qty = 1;
                }
            }
            const amount = money(qty * itemRate);
            return {
                ...row,
                qty,
                itemRate: money(itemRate),
                amount,
                autoAmount: money(autoShare),
                custom: isCustom,
            };
        });
        const amount = money(included.reduce((sum, row) => sum + row.amount, 0));
        return {
            key: cat.key,
            name: cat.name,
            weight,
            weightLabel: `${Number((weight * 100).toFixed(2))}%`,
            tier,
            rate: money(avgRate),
            weightedRate: money(area ? amount / area : weight * avgRate),
            amount,
            includedCount: included.length,
            totalCount: items.length,
            included,
        };
    });
    const extraBreakdown = (extraWorks || []).map((section) => {
        const included = (section.items || []).filter((item) => String(item.text || '').trim() && Number(item.qty) > 0).map((item) => {
            const qty = Number(item.qty) || 0;
            const itemRate = Number(item.rate) || 0;
            return {
                id: item.id,
                text: String(item.text || '').trim(),
                qty,
                itemRate: money(itemRate),
                amount: money(qty * itemRate),
                custom: true,
                extra: true,
                tier: 'custom',
            };
        });
        const amount = money(included.reduce((sum, row) => sum + row.amount, 0));
        return {
            key: section.id,
            name: String(section.title || '').trim() || 'Other / Extra work',
            extra: true,
            weight: 0,
            weightLabel: '—',
            tier: 'custom',
            rate: 0,
            weightedRate: 0,
            amount,
            includedCount: included.length,
            totalCount: (section.items || []).length,
            included,
        };
    });
    const breakdown = [...categoryBreakdown, ...extraBreakdown];
    const constructionCost = money(breakdown.reduce((sum, row) => sum + row.amount, 0));
    const effectiveRate = money(area ? constructionCost / area : 0);
    const wallArea = money(length * height);
    const wallCost = money(wallArea * wall);
    const grandTotal = money(constructionCost + wallCost);
    const payments = resolvePaymentRows(paymentStages, extraPayments, paymentPercents, grandTotal);
    const percents = payments.filter((row) => !row.extra && row.amountType === 'percent').map((row) => row.percent);
    return {
        selection: allSameTier(inferredTiers),
        effectiveRate,
        constructionCost,
        wallArea,
        wallCost,
        grandTotal,
        breakdown,
        payments,
        builtUpArea: area,
        wallLength: length,
        wallHeight: height,
        lineSelections: resolvedLines,
        categoryTiers: inferredTiers,
        packageRates: rates,
        wallRate: wall,
        linePrices,
        customLinePrices,
        categoryWeights,
        lineQty,
        lineRate,
        paymentPercents: percents,
        extraPayments: payments.filter((row) => row.extra),
        paymentStages: payments,
        extraWorks,
    };
};
