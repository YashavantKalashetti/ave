const mongoose = require('mongoose')

const boqItemSchema = mongoose.Schema({
    category: { type: String, default: '' },
    description: { type: String, required: true },
    packageKey: { type: String, default: 'custom' },
    unit: { type: String, default: 'Nos' },
    quantity: { type: Number, default: 1 },
    area: { type: Number, default: 0 },
    rate: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
    custom: { type: Boolean, default: false },
    rowIndex: { type: Number, default: -1 },
}, { _id: false })

const boqSchema = mongoose.Schema({
    title: { type: String, default: 'BOQ / Quotation' },
    clientName: { type: String, required: true },
    clientPhone: { type: String, default: '' },
    clientEmail: { type: String, default: '' },
    location: { type: String, default: '' },
    plotSize: { type: String, default: '' },
    notes: { type: String, default: '' },
    basePackage: {
        type: String,
        enum: ['standard', 'premium', 'luxury'],
        default: 'standard',
    },
    items: { type: [boqItemSchema], default: [] },
    taxPercent: { type: Number, default: 0 },
    subtotal: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    status: {
        type: String,
        enum: ['draft', 'sent'],
        default: 'draft',
    },
}, { timestamps: true })

module.exports = mongoose.model('Boq', boqSchema)
