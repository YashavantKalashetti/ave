const mongoose = require('mongoose')
const { DEFAULT_PAYMENTS, DEFAULT_TERMS, INTERIOR_LIBRARIES } = require('../data/interiorCatalog')

const interiorSettingsSchema = mongoose.Schema({
    key: { type: String, unique: true, default: 'interior' },
    quotePrefix: { type: String, default: 'AVE-IQ' },
    nextNumber: { type: Number, default: 1 },
    defaultGstPercent: { type: Number, default: 18 },
    defaultPackage: { type: String, default: 'premium' },
    preparedBy: { type: String, default: 'AVE Construction & Interiors' },
    companyPhone: { type: String, default: '+91 7676751561' },
    companyEmail: { type: String, default: () => process.env.EMAIL_NODEMAILER?.trim() || '' },
    companyWebsite: { type: String, default: 'www.aveconstructionandinteriors.com' },
    companyAddress: { type: String, default: '#45, Ashram Road, Near BLDEA Engineering College, Vijayapura – 586101' },
    companyTagline: { type: String, default: 'Listen better. Plan better. Build better.' },
    paymentStages: { type: Array, default: () => DEFAULT_PAYMENTS },
    terms: { type: Object, default: () => DEFAULT_TERMS },
    libraries: { type: Object, default: () => INTERIOR_LIBRARIES },
}, { timestamps: true })

module.exports = mongoose.model('InteriorSettings', interiorSettingsSchema)
