const mongoose = require('mongoose')

const packageSpecSchema = mongoose.Schema({
    specification: { type: String, default: '' },
    brand: { type: String, default: '' },
    material: { type: String, default: '' },
    model: { type: String, default: '' },
    finish: { type: String, default: '' },
    hardware: { type: String, default: '' },
    thickness: { type: String, default: '' },
    colour: { type: String, default: '' },
    size: { type: String, default: '' },
    materialRate: { type: Number, default: 0 },
    labourRate: { type: Number, default: 0 },
}, { _id: false })

const interiorMasterItemSchema = mongoose.Schema({
    category: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    unit: { type: String, default: 'Sq.ft' },
    materials: { type: [String], default: [] },
    brands: { type: [String], default: [] },
    finishes: { type: [String], default: [] },
    hardware: { type: [String], default: [] },
    packages: {
        standard: { type: packageSpecSchema, default: () => ({}) },
        premium: { type: packageSpecSchema, default: () => ({}) },
        luxury: { type: packageSpecSchema, default: () => ({}) },
    },
    active: { type: Boolean, default: true },
}, { timestamps: true })

interiorMasterItemSchema.index({ category: 1, name: 1 }, { unique: true })

module.exports = mongoose.model('InteriorMasterItem', interiorMasterItemSchema)
