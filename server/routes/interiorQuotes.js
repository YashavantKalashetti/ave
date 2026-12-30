const express = require('express')
const mongoose = require('mongoose')
const adminAuthentication = require('../middlewares/adminAuthentication')
const InteriorMasterItem = require('../models/interiorMasterItem')
const InteriorSettings = require('../models/interiorSettings')
const InteriorQuote = require('../models/interiorQuote')
const { buildInteriorCatalog, DEFAULT_PAYMENTS, DEFAULT_TERMS } = require('../data/interiorCatalog')
const { totalsFromQuote } = require('../utils/interiorCalc')

const router = express.Router()

const FIELDS = [
    'status', 'archived', 'clientName', 'projectName', 'siteLocation', 'contactNumber', 'email',
    'projectType', 'carpetArea', 'builtUpArea', 'quoteDate', 'validUntil', 'preparedBy',
    'package', 'items', 'discountType', 'discountValue', 'gstPercent', 'terms',
    'paymentSchedule', 'notes',
]

const pick = (body = {}) => {
    const payload = {}
    FIELDS.forEach((key) => {
        if (body[key] !== undefined) payload[key] = body[key]
    })
    return payload
}

const withTotals = (body) => {
    const payload = pick(body)
    const totals = totalsFromQuote(payload)
    return {
        ...payload,
        paymentSchedule: totals.payments,
        subtotal: totals.subtotal,
        discountAmount: totals.discount,
        gstAmount: totals.gstAmount,
        grandTotal: totals.grandTotal,
    }
}

const getSettings = async () => {
    let settings = await InteriorSettings.findOne({ key: 'interior' })
    if (!settings) settings = await InteriorSettings.create({ key: 'interior' })
    return settings
}

const seedMasters = async () => {
    const catalog = buildInteriorCatalog()
    let created = 0
    let updated = 0
    for (const row of catalog) {
        const exists = await InteriorMasterItem.findOne({ category: row.category, name: row.name })
        if (!exists) {
            await InteriorMasterItem.create(row)
            created += 1
        } else if (!exists.materials?.length || !exists.brands?.length || !exists.finishes?.length || !exists.hardware?.length) {
            if (!exists.materials?.length) exists.materials = row.materials
            if (!exists.brands?.length) exists.brands = row.brands
            if (!exists.finishes?.length) exists.finishes = row.finishes
            if (!exists.hardware?.length) exists.hardware = row.hardware
            await exists.save()
            updated += 1
        }
    }
    return { total: catalog.length, created, updated }
}

router.get('/masters', adminAuthentication, async (req, res) => {
    try {
        const count = await InteriorMasterItem.countDocuments()
        const missingOptions = await InteriorMasterItem.countDocuments({
            $or: [
                { materials: { $exists: false } },
                { materials: { $size: 0 } },
                { brands: { $size: 0 } },
                { finishes: { $size: 0 } },
                { hardware: { $size: 0 } },
            ],
        })
        if (count === 0 || missingOptions > 0) await seedMasters()
        const items = await InteriorMasterItem.find().sort({ category: 1, name: 1 })
        return res.status(200).json({ items })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.post('/masters/seed', adminAuthentication, async (req, res) => {
    try {
        const result = await seedMasters()
        return res.status(200).json({ msg: 'Interior catalog ready', ...result })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.post('/masters', adminAuthentication, async (req, res) => {
    try {
        if (!req.body.name?.trim() || !req.body.category?.trim()) {
            return res.status(400).json({ error: 'Category and item name are required' })
        }
        const item = await InteriorMasterItem.create(req.body)
        return res.status(201).json({ msg: 'Item added', item })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

router.patch('/masters/:id', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid item ID' })
    }
    try {
        const item = await InteriorMasterItem.findByIdAndUpdate(req.params.id, req.body, { new: true })
        if (!item) return res.status(404).json({ error: 'Item not found' })
        return res.status(200).json({ msg: 'Item updated', item })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

router.delete('/masters/:id', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid item ID' })
    }
    try {
        await InteriorMasterItem.findByIdAndDelete(req.params.id)
        return res.status(200).json({ msg: 'Item deleted' })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.get('/settings', adminAuthentication, async (req, res) => {
    try {
        const settings = await getSettings()
        return res.status(200).json({ settings })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.put('/settings', adminAuthentication, async (req, res) => {
    try {
        const settings = await InteriorSettings.findOneAndUpdate(
            { key: 'interior' },
            { ...req.body, key: 'interior' },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        )
        return res.status(200).json({ msg: 'Settings saved', settings })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

router.get('/stats', adminAuthentication, async (req, res) => {
    try {
        const quotes = await InteriorQuote.find({ archived: { $ne: true } })
        const countBy = (status) => quotes.filter((q) => q.status === status).length
        return res.status(200).json({
            stats: {
                total: quotes.length,
                draft: countBy('draft'),
                sent: countBy('sent'),
                approved: countBy('approved'),
                rejected: countBy('rejected'),
                totalValue: quotes.reduce((sum, q) => sum + (q.grandTotal || 0), 0),
            },
        })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.get('/', adminAuthentication, async (req, res) => {
    try {
        const filter = { archived: { $ne: true } }
        if (req.query.status) filter.status = req.query.status
        if (req.query.q) {
            const queryText = req.query.q.replace(/[.*+?^$\{\}()|[\]\\]/g, '\\$&')
            filter.$or = [
                { clientName: new RegExp(queryText, 'i') },
                { projectName: new RegExp(queryText, 'i') },
                { quoteNumber: new RegExp(queryText, 'i') },
                { siteLocation: new RegExp(queryText, 'i') },
            ]
        }
        const quotes = await InteriorQuote.find(filter).sort({ updatedAt: -1 })
        return res.status(200).json({ quotes })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

const nextQuoteNumber = async () => {
    const settings = await getSettings()
    const year = new Date().getFullYear()
    const num = String(settings.nextNumber || 1).padStart(4, '0')
    const quoteNumber = `${settings.quotePrefix || 'AVE-IQ'}-${year}-${num}`
    settings.nextNumber = (settings.nextNumber || 1) + 1
    await settings.save()
    return quoteNumber
}

const defaultsFromSettings = async () => {
    const settings = await getSettings()
    const terms = settings.terms || DEFAULT_TERMS
    return {
        preparedBy: settings.preparedBy,
        gstPercent: settings.defaultGstPercent,
        package: settings.defaultPackage,
        terms,
        paymentSchedule: (settings.paymentStages || DEFAULT_PAYMENTS).map((row) => ({
            name: row.name,
            percent: row.percent,
            amountType: 'percent',
            amount: 0,
        })),
    }
}

router.post('/', adminAuthentication, async (req, res) => {
    try {
        if (!req.body.clientName?.trim()) {
            return res.status(400).json({ error: 'Client name is required' })
        }
        const defaults = await defaultsFromSettings()
        const quoteNumber = req.body.quoteNumber || await nextQuoteNumber()
        const quote = await InteriorQuote.create({
            ...defaults,
            ...withTotals(req.body),
            quoteNumber,
            version: req.body.version || 1,
            rootId: req.body.rootId || null,
            parentId: req.body.parentId || null,
        })
        if (!quote.rootId) {
            quote.rootId = quote._id
            await quote.save()
        }
        return res.status(201).json({ msg: 'Quotation saved', quote })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

router.get('/:id', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid quotation ID' })
    }
    try {
        const quote = await InteriorQuote.findById(req.params.id)
        if (!quote) return res.status(404).json({ error: 'Quotation not found' })
        const versions = await InteriorQuote.find({
            $or: [{ _id: quote.rootId || quote._id }, { rootId: quote.rootId || quote._id }],
        }).sort({ version: 1 }).select('quoteNumber version status updatedAt grandTotal')
        return res.status(200).json({ quote, versions })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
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
        const quote = await InteriorQuote.findByIdAndUpdate(req.params.id, withTotals(req.body), { new: true })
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
        await InteriorQuote.findByIdAndDelete(req.params.id)
        return res.status(200).json({ msg: 'Quotation deleted' })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.post('/:id/duplicate', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid quotation ID' })
    }
    try {
        const source = await InteriorQuote.findById(req.params.id).lean()
        if (!source) return res.status(404).json({ error: 'Quotation not found' })
        const quoteNumber = await nextQuoteNumber()
        delete source._id
        const copy = await InteriorQuote.create({
            ...source,
            ...withTotals(source),
            quoteNumber,
            version: 1,
            parentId: null,
            rootId: null,
            status: 'draft',
            archived: false,
            clientName: `${source.clientName} (Copy)`,
        })
        copy.rootId = copy._id
        await copy.save()
        return res.status(201).json({ msg: 'Quotation duplicated', quote: copy })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

router.post('/:id/revise', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid quotation ID' })
    }
    try {
        const source = await InteriorQuote.findById(req.params.id).lean()
        if (!source) return res.status(404).json({ error: 'Quotation not found' })
        const rootId = source.rootId || source._id
        const latest = await InteriorQuote.find({
            $or: [{ _id: rootId }, { rootId }],
        }).sort({ version: -1 }).limit(1)
        const version = (latest[0]?.version || source.version || 1) + 1
        delete source._id
        const revision = await InteriorQuote.create({
            ...source,
            ...withTotals(source),
            quoteNumber: source.quoteNumber,
            version,
            parentId: req.params.id,
            rootId,
            status: 'draft',
            archived: false,
        })
        return res.status(201).json({ msg: `Revision V${version} created`, quote: revision })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

module.exports = router
