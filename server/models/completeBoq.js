const mongoose = require('mongoose')

const line = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    unit: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    rate: { type: Number, required: true, min: 0 },
    amount: Number,
}, { _id: false })

const work = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    materials: [line],
    labour: [line],
    materialCost: Number,
    labourCost: Number,
    total: Number,
}, { _id: false })

const schema = new mongoose.Schema({
    project: { type: String, required: true, trim: true },
    client: String,
    location: String,
    works: [work],
    gst: { type: Number, min: 0, max: 100, default: 0, required: true },
    materialCost: Number,
    labourCost: Number,
    subtotal: Number,
    gstAmount: Number,
    grandTotal: Number,
}, { timestamps: true, optimisticConcurrency: true })

// Use integer paise and thousandths of a unit. Round each line before summing.
function sumLines(lines) {
    return lines.reduce((sum, row) => {
        const qty = Math.round(row.quantity * 1000)
        const price = Math.round(row.rate * 100)
        if (qty / 1000 !== row.quantity || price / 100 !== row.rate || !Number.isSafeInteger(qty * price)) {
            throw new Error('Check quantity (3 decimals) and rate (2 decimals).')
        }
        const amount = Math.round(qty * price / 1000)
        row.amount = amount / 100
        return sum + amount
    }, 0)
}

schema.pre('validate', function () {
    if (!this.works.length) throw new Error('Add at least one work.')
    let materials = 0
    let labour = 0
    for (const item of this.works) {
        if (!item.materials.length && !item.labour.length) throw new Error('Add a cost line to each work.')
        const m = sumLines(item.materials)
        const l = sumLines(item.labour)
        item.materialCost = m / 100
        item.labourCost = l / 100
        item.total = (m + l) / 100
        materials += m
        labour += l
    }
    const subtotal = materials + labour
    const basisPoints = Math.round(this.gst * 100)
    if (basisPoints / 100 !== this.gst || !Number.isSafeInteger(subtotal * basisPoints) || !Number.isSafeInteger(subtotal)) {
        throw new Error('Check the project total and GST percentage.')
    }
    const tax = Math.round(subtotal * basisPoints / 10000)
    this.materialCost = materials / 100
    this.labourCost = labour / 100
    this.subtotal = subtotal / 100
    this.gstAmount = tax / 100
    this.grandTotal = (subtotal + tax) / 100
})

module.exports = mongoose.model('CompleteBoq', schema)
