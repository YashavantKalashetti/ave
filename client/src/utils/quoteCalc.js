export const GOLD = '#C9A227';
export const BLACK = '#0d0d0d';
export const FLOORS = ['Basement', 'Ground Floor', 'First Floor', 'Second Floor', 'Third Floor', 'Terrace', 'External Works'];
export const ROOMS = ['Living Room', 'Bedroom', 'Kitchen', 'Dining', 'Bathroom', 'Utility', 'Balcony', 'Lobby', 'Staircase', 'Terrace', 'Parking', 'External Area', 'Whole Floor'];
export const UNITS = ['Sq.ft', 'Sq.m', 'Rft', 'Rm', 'Cu.ft', 'Cu.m', 'Kg', 'Ton', 'Nos', 'Set', 'Pair', 'LS'];
export const PROJECT_TYPES = ['Residential', 'Commercial', 'G+1 Residential', 'G+2 Residential', 'G+3 Residential', 'Villa', 'Apartment', 'Interior + Civil', 'Renovation'];
export const PACKAGES = [
    { key: 'standard', label: 'STANDARD', color: '#4a7c59', tagline: 'Quality essentials' },
    { key: 'premium', label: 'PREMIUM', color: '#C9A227', tagline: 'Most popular' },
    { key: 'luxury', label: 'LUXURY', color: '#8b1a1a', tagline: 'No compromises' },
];
export const ITEM_STATUS = [
    { key: 'included', label: 'Included' },
    { key: 'optional', label: 'Optional' },
    { key: 'excluded', label: 'Excluded' },
];
export const QUOTE_STATUS = [
    { key: 'draft', label: 'Draft' },
    { key: 'sent', label: 'Sent' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'negotiation', label: 'Under Negotiation' },
];
export const MEASURE_TYPES = [
    { key: 'wall', label: 'Wall area (L × H − openings)' },
    { key: 'floor', label: 'Floor area (L × W − openings)' },
    { key: 'plaster', label: 'Plaster (L × H − openings)' },
    { key: 'painting', label: 'Painting (L × H − openings)' },
    { key: 'concrete', label: 'Concrete volume (L × W × D)' },
    { key: 'brickwork', label: 'Brickwork (L × H × thickness − openings)' },
];

export const money = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const inr = (n) =>
    `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;

export const packageLabel = (key) => (PACKAGES.find((p) => p.key === key)?.label || key || '').toString();

export const lineAmounts = (item = {}) => {
    const qty = Number(item.quantity) || 0;
    const wastage = item.wastageEnabled ? (Number(item.wastagePercent) || 0) : 0;
    const billableQty = money(qty * (1 + wastage / 100));
    const materialAmount = money(billableQty * (Number(item.materialRate) || 0));
    const labourAmount = money(billableQty * (Number(item.labourRate) || 0));
    const otherAmount = money(billableQty * (Number(item.otherRate) || 0));
    const transportAmount = money(Number(item.transportation) || 0);
    const base = money(materialAmount + labourAmount + otherAmount + transportAmount);
    const discountValue = item.discountType === 'percent'
        ? money(base * (Number(item.discount) || 0) / 100)
        : money(Number(item.discount) || 0);
    const afterDiscount = money(Math.max(0, base - discountValue));
    const overheadAmount = money(afterDiscount * (Number(item.overheadPercent) || 0) / 100);
    const profitAmount = money((afterDiscount + overheadAmount) * (Number(item.profitPercent) || 0) / 100);
    const internalCost = money(afterDiscount + overheadAmount);
    const selling = money(internalCost + profitAmount);
    const gstAmount = money(selling * (Number(item.gstPercent) || 0) / 100);
    return {
        billableQty,
        materialAmount,
        labourAmount,
        otherAmount,
        transportAmount,
        discountAmount: discountValue,
        overheadAmount,
        profitAmount,
        internalCost,
        sellingRate: billableQty > 0 ? money(selling / billableQty) : selling,
        gstAmount,
        total: selling,
    };
};

export const isBillable = (item) => {
    if (!item) return false;
    if (item.status === 'excluded') return false;
    if (item.status === 'optional' && !item.optionalSelected) return false;
    return true;
};

export const totalsFromQuote = (quote = {}) => {
    const items = quote.items || [];
    const billable = items.filter(isBillable);
    const categoryTotals = {};
    const floorTotals = {};
    billable.forEach((item) => {
        const amt = lineAmounts(item);
        const cat = item.category || 'Other';
        const floor = item.floor || 'Unassigned';
        categoryTotals[cat] = money((categoryTotals[cat] || 0) + amt.total);
        floorTotals[floor] = money((floorTotals[floor] || 0) + amt.total);
    });
    const subtotal = money(billable.reduce((sum, item) => sum + lineAmounts(item).total, 0));
    const discount = quote.discountType === 'percent'
        ? money(subtotal * (Number(quote.discountValue) || 0) / 100)
        : money(Number(quote.discountValue) || 0);
    const taxable = money(Math.max(0, subtotal - discount));
    const gstPercent = Number(quote.gstPercent) || 0;
    const gstAmount = money(taxable * gstPercent / 100);
    const transportation = money(Number(quote.transportation) || 0);
    const grandTotal = money(taxable + gstAmount + transportation);
    const payments = (quote.paymentSchedule || []).map((row) => ({
        ...row,
        amount: row.amountType === 'fixed'
            ? money(row.amount)
            : money(grandTotal * (Number(row.percent) || 0) / 100),
    }));
    return { categoryTotals, floorTotals, subtotal, discount, taxable, gstPercent, gstAmount, transportation, grandTotal, payments };
};

export const measureQty = ({ type, length = 0, width = 0, height = 0, depth = 0, thickness = 0, openings = 0 }) => {
    const L = Number(length) || 0;
    const W = Number(width) || 0;
    const H = Number(height) || 0;
    const D = Number(depth) || 0;
    const T = Number(thickness) || 0;
    const O = Number(openings) || 0;
    if (type === 'floor') return money(Math.max(0, L * W - O));
    if (type === 'wall' || type === 'plaster' || type === 'painting') return money(Math.max(0, L * H - O));
    if (type === 'concrete') return money(Math.max(0, L * W * D));
    if (type === 'brickwork') return money(Math.max(0, L * H * (T || 1) - O));
    return 0;
};

export const lineFromMaster = (master, packageKey, extra = {}) => {
    const spec = master.packages?.[packageKey] || master.packages?.standard || {};
    return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        masterId: master._id || '',
        category: master.category,
        subCategory: master.subCategory || '',
        floor: extra.floor || 'Ground Floor',
        room: extra.room || 'Whole Floor',
        name: master.name,
        description: master.description || '',
        material: spec.material || '',
        brand: spec.brand || '',
        model: spec.model || '',
        specification: spec.specification || '',
        thickness: spec.thickness || '',
        size: spec.size || '',
        unit: master.unit || 'Sq.ft',
        quantity: extra.quantity || 0,
        length: 0,
        width: 0,
        height: 0,
        depth: 0,
        openings: 0,
        materialRate: spec.materialRate || 0,
        labourRate: spec.labourRate || 0,
        otherRate: spec.otherRate || 0,
        transportation: 0,
        discount: 0,
        discountType: 'fixed',
        gstPercent: spec.gstPercent ?? master.defaultGstPercent ?? 18,
        wastagePercent: spec.wastagePercent || master.defaultWastagePercent || 0,
        wastageEnabled: Boolean(master.wastageEnabled),
        overheadPercent: 0,
        profitPercent: 0,
        status: 'included',
        optionalSelected: false,
        brands: master.brands || [],
        materials: master.materials || [],
    };
};

export const withLineIds = (items = []) => items.map((item, index) => ({
    ...item,
    id: item.id || item._id || `line-${index}-${item.name || 'item'}`,
}));

export const remapItemsToPackage = (items, masters, packageKey) => items.map((item) => {
    const master = (masters || []).find((row) =>
        String(row._id) === String(item.masterId)
        || (row.category === item.category && row.name === item.name)
    );
    if (!master) return item;
    const next = lineFromMaster(master, packageKey, {
        floor: item.floor,
        room: item.room,
        quantity: item.quantity,
    });
    return {
        ...item,
        specification: next.specification,
        brand: next.brand || item.brand,
        material: next.material || item.material,
        materialRate: next.materialRate,
        labourRate: next.labourRate,
        otherRate: next.otherRate,
        unit: next.unit,
        gstPercent: next.gstPercent,
        wastagePercent: next.wastagePercent,
        wastageEnabled: next.wastageEnabled,
    };
});
