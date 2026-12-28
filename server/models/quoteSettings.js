const mongoose = require('mongoose')
const { DEFAULT_PAYMENTS, DEFAULT_TERMS } = require('../data/constructionCatalog')

const quoteSettingsSchema = mongoose.Schema({
    key: { type: String, unique: true, default: 'default' },
    quotePrefix: { type: String, default: 'AVE-Q' },
    nextNumber: { type: Number, default: 1 },
    defaultGstPercent: { type: Number, default: 18 },
    defaultPackage: { type: String, default: 'premium' },
    preparedBy: { type: String, default: 'AVE Construction & Interiors' },
    companyPhone: { type: String, default: '+91 7676751561' },
    companyEmail: { type: String, default: () => process.env.EMAIL_NODEMAILER?.trim() || '' },
    companyWebsite: { type: String, default: 'www.aveconstructionandinteriors.com' },
    companyAddress: { type: String, default: '#45, Ashram Road, Near BLDEA Engineering College, Vijayapura – 586101' },
    paymentStages: { type: Array, default: () => DEFAULT_PAYMENTS },
    terms: { type: Object, default: () => DEFAULT_TERMS },
}, { timestamps: true })

module.exports = mongoose.model('QuoteSettings', quoteSettingsSchema)
