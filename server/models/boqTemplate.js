const mongoose = require('mongoose')

const templateItemSchema = mongoose.Schema({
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

const boqTemplateSchema = mongoose.Schema({
    key: { type: String, unique: true, default: 'default' },
    title: { type: String, default: 'BOQ / Quotation' },
    notes: { type: String, default: '' },
    basePackage: {
        type: String,
        enum: ['standard', 'premium', 'luxury'],
        default: 'standard',
    },
    items: { type: [templateItemSchema], default: [] },
    taxPercent: { type: Number, default: 0 },
    subtotal: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
}, { timestamps: true })

module.exports = mongoose.model('BoqTemplate', boqTemplateSchema)
