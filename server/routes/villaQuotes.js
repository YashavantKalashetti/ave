const express = require('express')
const mongoose = require('mongoose')
const adminAuthentication = require('../middlewares/adminAuthentication')
const VillaQuote = require('../models/villaQuote')

const router = express.Router()

const FIELDS = [
    'clientName', 'siteLocation', 'contactNumber', 'email', 'builtUpArea', 'wallLength',
    'wallHeight', 'basePackage', 'categoryTiers', 'lineSelections',
    'standardRate', 'premiumRate', 'luxuryRate', 'wallRate',
    'linePrices', 'customLinePrices', 'lineQty', 'lineRate', 'categoryWeights', 'showCategoryWeights', 'paymentPercents',
    'extraPayments', 'paymentStages', 'extraWorks',
    'showPaymentSchedule', 'showBankDetails', 'bankDetails', 'showBankFields',
    'effectiveRate', 'constructionCost',
    'wallArea', 'wallCost', 'grandTotal', 'breakdown', 'payments', 'notes', 'quoteTitle', 'status',
]

const pick = (body = {}) => {
    const payload = {}
    FIELDS.forEach((key) => {
        if (body[key] !== undefined) payload[key] = body[key]
    })
    return payload
}

const nextNumber = async () => {
    const year = new Date().getFullYear()
    const count = await VillaQuote.countDocuments()
    return `AVE-VQ-${year}-${String(count + 1).padStart(4, '0')}`
}

router.get('/', adminAuthentication, async (req, res) => {
    try {
        const quotes = await VillaQuote.find().sort({ updatedAt: -1 })
        return res.status(200).json({ quotes })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.get('/:id', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid quotation ID' })
    }
    try {
        const quote = await VillaQuote.findById(req.params.id)
        if (!quote) return res.status(404).json({ error: 'Quotation not found' })
        return res.status(200).json({ quote })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.post('/', adminAuthentication, async (req, res) => {
    try {
        if (!req.body.clientName?.trim()) {
            return res.status(400).json({ error: 'Client name is required' })
        }
        const quote = await VillaQuote.create({
            ...pick(req.body),
            quoteNumber: await nextNumber(),
        })
        return res.status(201).json({ msg: 'Quotation saved', quote })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

router.patch('/:id', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid quotation ID' })
    }
    try {
        if (!req.body.clientName?.trim()) {
            return res.status(400).json({ error: 'Client name is required' })
        }
        const quote = await VillaQuote.findByIdAndUpdate(req.params.id, pick(req.body), { new: true })
        if (!quote) return res.status(404).json({ error: 'Quotation not found' })
        return res.status(200).json({ msg: 'Quotation updated', quote })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

router.delete('/:id', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid quotation ID' })
    }
    try {
        await VillaQuote.findByIdAndDelete(req.params.id)
        return res.status(200).json({ msg: 'Quotation deleted' })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

module.exports = router
