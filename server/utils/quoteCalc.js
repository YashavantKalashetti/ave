const money = (n) => Math.round((Number(n) || 0) * 100) / 100

const lineAmounts = (item = {}) => {
    const qty = Number(item.quantity) || 0
    const wastage = item.wastageEnabled ? (Number(item.wastagePercent) || 0) : 0
    const billableQty = money(qty * (1 + wastage / 100))
    const materialAmount = money(billableQty * (Number(item.materialRate) || 0))
    const labourAmount = money(billableQty * (Number(item.labourRate) || 0))
    const otherAmount = money(billableQty * (Number(item.otherRate) || 0))
    const transportAmount = money(Number(item.transportation) || 0)
    const base = money(materialAmount + labourAmount + otherAmount + transportAmount)
    const discountValue = item.discountType === 'percent'
        ? money(base * (Number(item.discount) || 0) / 100)
        : money(Number(item.discount) || 0)
    const afterDiscount = money(Math.max(0, base - discountValue))
    const overheadAmount = money(afterDiscount * (Number(item.overheadPercent) || 0) / 100)
    const profitAmount = money((afterDiscount + overheadAmount) * (Number(item.profitPercent) || 0) / 100)
    const internalCost = money(afterDiscount + overheadAmount)
    const selling = money(internalCost + profitAmount)
    const gstAmount = money(selling * (Number(item.gstPercent) || 0) / 100)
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
    }
}

const isBillable = (item) => {
    if (!item) return false
    if (item.status === 'excluded') return false
    if (item.status === 'optional' && !item.optionalSelected) return false
    return true
}

const totalsFromQuote = (quote = {}) => {
    const items = quote.items || []
    const billable = items.filter(isBillable)
    const categoryTotals = {}
    billable.forEach((item) => {
        const cat = item.category || 'Other'
        const amt = lineAmounts(item)
        if (!categoryTotals[cat]) categoryTotals[cat] = 0
        categoryTotals[cat] = money(categoryTotals[cat] + amt.total)
    })
    const floorTotals = {}
    billable.forEach((item) => {
        const floor = item.floor || 'Unassigned'
        const amt = lineAmounts(item)
        if (!floorTotals[floor]) floorTotals[floor] = 0
        floorTotals[floor] = money(floorTotals[floor] + amt.total)
    })
    const subtotal = money(billable.reduce((sum, item) => sum + lineAmounts(item).total, 0))
    const discount = quote.discountType === 'percent'
        ? money(subtotal * (Number(quote.discountValue) || 0) / 100)
        : money(Number(quote.discountValue) || 0)
    const taxable = money(Math.max(0, subtotal - discount))
    const gstPercent = Number(quote.gstPercent) || 0
    const gstAmount = money(taxable * gstPercent / 100)
    const transportation = money(Number(quote.transportation) || 0)
    const grandTotal = money(taxable + gstAmount + transportation)
    const payments = (quote.paymentSchedule || []).map((row) => ({
        ...row,
        amount: row.amountType === 'fixed'
            ? money(row.amount)
            : money(grandTotal * (Number(row.percent) || 0) / 100),
    }))
    return { categoryTotals, floorTotals, subtotal, discount, taxable, gstPercent, gstAmount, transportation, grandTotal, payments }
}

const measureQty = ({ type, length = 0, width = 0, height = 0, depth = 0, thickness = 0, openings = 0 }) => {
    const L = Number(length) || 0
    const W = Number(width) || 0
    const H = Number(height) || 0
    const D = Number(depth) || 0
    const T = Number(thickness) || 0
    const O = Number(openings) || 0
    if (type === 'floor') return money(Math.max(0, L * W - O))
    if (type === 'wall' || type === 'plaster' || type === 'painting') return money(Math.max(0, L * H - O))
    if (type === 'concrete') return money(Math.max(0, L * W * D))
    if (type === 'brickwork') return money(Math.max(0, L * H * (T || 1) - O))
    return 0
}

module.exports = { money, lineAmounts, isBillable, totalsFromQuote, measureQty }
