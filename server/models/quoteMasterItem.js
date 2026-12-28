const mongoose = require('mongoose')

const packageSpecSchema = mongoose.Schema({
    specification: { type: String, default: '' },
    brand: { type: String, default: '' },
    material: { type: String, default: '' },
    model: { type: String, default: '' },
    thickness: { type: String, default: '' },
    size: { type: String, default: '' },
    materialRate: { type: Number, default: 0 },
    labourRate: { type: Number, default: 0 },
    otherRate: { type: Number, default: 0 },
    gstPercent: { type: Number, default: 18 },
    wastagePercent: { type: Number, default: 0 },
}, { _id: false })

const quoteMasterItemSchema = mongoose.Schema({
    category: { type: String, required: true },
    subCategory: { type: String, default: '' },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    unit: { type: String, default: 'Sq.ft' },
    brands: { type: [String], default: [] },
    materials: { type: [String], default: [] },
    defaultWastagePercent: { type: Number, default: 0 },
    wastageEnabled: { type: Boolean, default: false },
    defaultGstPercent: { type: Number, default: 18 },
    packages: {
        standard: { type: packageSpecSchema, default: () => ({}) },
        premium: { type: packageSpecSchema, default: () => ({}) },
        luxury: { type: packageSpecSchema, default: () => ({}) },
    },
    active: { type: Boolean, default: true },
}, { timestamps: true })

quoteMasterItemSchema.index({ category: 1, name: 1 }, { unique: true })

module.exports = mongoose.model('QuoteMasterItem', quoteMasterItemSchema)
