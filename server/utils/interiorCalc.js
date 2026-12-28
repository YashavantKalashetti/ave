const money = (n) => Math.round((Number(n) || 0) * 100) / 100

const isBillable = (item) => {
    if (!item) return false
    if (item.status === 'excluded') return false
    if (item.status === 'optional' && !item.optionalSelected) return false
    return true
}

const parseSize = (value) => {
    if (value === undefined || value === null || value === '') return 0
    const direct = Number(value)
    if (Number.isFinite(direct) && direct >= 0) return direct
    const parts = String(value).split(/[x×*]/i).map((part) => Number(part.trim())).filter((n) => Number.isFinite(n))
    if (parts.length >= 2) return parts.reduce((sum, n) => sum * n, 1)
    return 0
}

const measureSize = (item = {}) => {
    const fromSize = parseSize(item.size)
    if (fromSize > 0) return fromSize
    const length = Number(item.length) || 0
    const width = Number(item.width) || 0
    if (length > 0 && width > 0) return money(length * width)
    return Number(item.quantity) || 0
}

const lineAmounts = (item = {}) => {
    const size = measureSize(item)
    const materialRate = Number(item.materialRate) || 0
    const labourRate = Number(item.labourRate) || 0
    const combinedRate = money(materialRate + labourRate)
    const materialAmount = money(size * materialRate)
    const labourAmount = money(size * labourRate)
    const base = money(size * combinedRate)
    const discountValue = item.discountType === 'percent'
        ? money(base * (Number(item.discount) || 0) / 100)
        : money(Number(item.discount) || 0)
    const total = money(Math.max(0, base - discountValue))
    return { qty: size, size, materialRate, labourRate, combinedRate, materialAmount, labourAmount, discountAmount: discountValue, total }
}

const totalsFromQuote = (quote = {}) => {
    const items = quote.items || []
    const billable = items.filter(isBillable)
    const roomTotals = {}
    const categoryTotals = {}
    billable.forEach((item) => {
        const amt = lineAmounts(item)
        const room = item.room || 'Unassigned'
        const cat = item.category || 'Other'
        roomTotals[room] = money((roomTotals[room] || 0) + amt.total)
        categoryTotals[cat] = money((categoryTotals[cat] || 0) + amt.total)
    })
    const subtotal = money(billable.reduce((sum, item) => sum + lineAmounts(item).total, 0))
    const discount = quote.discountType === 'percent'
        ? money(subtotal * (Number(quote.discountValue) || 0) / 100)
        : money(Number(quote.discountValue) || 0)
    const taxable = money(Math.max(0, subtotal - discount))
    const gstPercent = Number(quote.gstPercent) || 0
    const gstAmount = money(taxable * gstPercent / 100)
    const grandTotal = money(taxable + gstAmount)
    const payments = (quote.paymentSchedule || []).map((row) => ({
        ...row,
        amount: row.amountType === 'fixed'
            ? money(row.amount)
            : money(grandTotal * (Number(row.percent) || 0) / 100),
    }))
    return { roomTotals, categoryTotals, subtotal, discount, taxable, gstPercent, gstAmount, grandTotal, payments }
}

module.exports = { money, isBillable, lineAmounts, totalsFromQuote }
