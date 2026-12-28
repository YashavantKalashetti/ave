const mongoose = require('mongoose')

const lineSchema = mongoose.Schema({
    masterId: { type: String, default: '' },
    category: { type: String, default: '' },
    room: { type: String, default: '' },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    material: { type: String, default: '' },
    brand: { type: String, default: '' },
    model: { type: String, default: '' },
    specification: { type: String, default: '' },
    finish: { type: String, default: '' },
    hardware: { type: String, default: '' },
    thickness: { type: String, default: '' },
    colour: { type: String, default: '' },
    size: { type: String, default: '' },
    unit: { type: String, default: 'Sq.ft' },
    quantity: { type: Number, default: 1 },
    length: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    materialRate: { type: Number, default: 0 },
    labourRate: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    discountType: { type: String, enum: ['fixed', 'percent'], default: 'fixed' },
    gstPercent: { type: Number, default: 0 },
    status: { type: String, enum: ['included', 'optional', 'excluded'], default: 'included' },
    optionalSelected: { type: Boolean, default: false },
}, { _id: true })

const paymentSchema = mongoose.Schema({
    name: { type: String, default: '' },
    percent: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
    amountType: { type: String, enum: ['percent', 'fixed'], default: 'percent' },
}, { _id: false })

const interiorQuoteSchema = mongoose.Schema({
    quoteNumber: { type: String, required: true },
    version: { type: Number, default: 1 },
    rootId: { type: mongoose.Schema.Types.ObjectId, default: null },
    parentId: { type: mongoose.Schema.Types.ObjectId, default: null },
    status: {
        type: String,
        enum: ['draft', 'sent', 'approved', 'rejected'],
        default: 'draft',
    },
    archived: { type: Boolean, default: false },
    clientName: { type: String, required: true },
    projectName: { type: String, default: '' },
    siteLocation: { type: String, default: '' },
    contactNumber: { type: String, default: '' },
    email: { type: String, default: '' },
    projectType: { type: String, default: 'Residential' },
    carpetArea: { type: String, default: '' },
    builtUpArea: { type: String, default: '' },
    quoteDate: { type: Date, default: Date.now },
    validUntil: { type: Date, default: null },
    preparedBy: { type: String, default: 'AVE Construction & Interiors' },
    package: { type: String, enum: ['standard', 'premium', 'luxury'], default: 'premium' },
    items: { type: [lineSchema], default: [] },
    discountType: { type: String, enum: ['fixed', 'percent'], default: 'percent' },
    discountValue: { type: Number, default: 0 },
    gstPercent: { type: Number, default: 18 },
    terms: { type: Object, default: {} },
    paymentSchedule: { type: [paymentSchema], default: [] },
    notes: { type: String, default: '' },
    subtotal: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    gstAmount: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
}, { timestamps: true })

interiorQuoteSchema.index({ quoteNumber: 1, version: 1 })
interiorQuoteSchema.index({ clientName: 1, createdAt: -1 })

module.exports = mongoose.model('InteriorQuote', interiorQuoteSchema)
