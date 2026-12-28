const express = require('express')
const mongoose = require('mongoose')
const adminAuthentication = require('../middlewares/adminAuthentication')
const QuoteMasterItem = require('../models/quoteMasterItem')
const QuoteSettings = require('../models/quoteSettings')
const ConstructionQuote = require('../models/constructionQuote')
const { buildConstructionCatalog, DEFAULT_PAYMENTS, DEFAULT_TERMS } = require('../data/constructionCatalog')
const { totalsFromQuote } = require('../utils/quoteCalc')

const router = express.Router()

const FIELDS = [
    'status', 'archived', 'clientName', 'projectName', 'siteLocation', 'contactNumber', 'email',
    'projectType', 'plotSize', 'builtUpArea', 'floorsCount', 'quoteDate', 'validUntil', 'preparedBy',
    'package', 'items', 'discountType', 'discountValue', 'gstPercent', 'transportation',
    'showBreakupOnQuote', 'inclusions', 'exclusions', 'specifications', 'timeline', 'warranty',
    'clientResponsibilities', 'additionalConditions', 'priceValidity', 'paymentSchedule', 'notes',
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
    let settings = await QuoteSettings.findOne({ key: 'default' })
    if (!settings) {
        settings = await QuoteSettings.create({ key: 'default' })
    }
    return settings
}

const seedMasters = async () => {
    const catalog = buildConstructionCatalog()
    let created = 0
    for (const row of catalog) {
        const exists = await QuoteMasterItem.findOne({ category: row.category, name: row.name })
        if (!exists) {
            await QuoteMasterItem.create(row)
            created += 1
        }
    }
    return { total: catalog.length, created }
}

router.get('/masters', adminAuthentication, async (req, res) => {
    try {
        const count = await QuoteMasterItem.countDocuments()
        if (count === 0) await seedMasters()
        const items = await QuoteMasterItem.find().sort({ category: 1, name: 1 })
        return res.status(200).json({ items })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

router.post('/masters/seed', adminAuthentication, async (req, res) => {
    try {
        const result = await seedMasters()
        return res.status(200).json({ msg: 'Master catalog ready', ...result })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

router.post('/masters', adminAuthentication, async (req, res) => {
    try {
        if (!req.body.name?.trim() || !req.body.category?.trim()) {
            return res.status(400).json({ error: 'Category and item name are required' })
        }
        const item = await QuoteMasterItem.create(req.body)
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
        const item = await QuoteMasterItem.findByIdAndUpdate(req.params.id, req.body, { new: true })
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
        await QuoteMasterItem.findByIdAndDelete(req.params.id)
        return res.status(200).json({ msg: 'Item deleted' })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

router.get('/settings', adminAuthentication, async (req, res) => {
    try {
        const settings = await getSettings()
        return res.status(200).json({ settings })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

router.put('/settings', adminAuthentication, async (req, res) => {
    try {
        const settings = await QuoteSettings.findOneAndUpdate(
            { key: 'default' },
            { ...req.body, key: 'default' },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        )
        return res.status(200).json({ msg: 'Settings saved', settings })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

router.get('/stats', adminAuthentication, async (req, res) => {
    try {
        const quotes = await ConstructionQuote.find({ archived: { $ne: true } })
        const monthStart = new Date()
        monthStart.setDate(1)
        monthStart.setHours(0, 0, 0, 0)
        const countBy = (status) => quotes.filter((q) => q.status === status).length
        const thisMonth = quotes.filter((q) => new Date(q.createdAt) >= monthStart)
        return res.status(200).json({
            stats: {
                total: quotes.length,
                draft: countBy('draft'),
                sent: countBy('sent'),
                approved: countBy('approved'),
                rejected: countBy('rejected'),
                negotiation: countBy('negotiation'),
                totalValue: quotes.reduce((sum, q) => sum + (q.grandTotal || 0), 0),
                monthCount: thisMonth.length,
                monthValue: thisMonth.reduce((sum, q) => sum + (q.grandTotal || 0), 0),
            },
        })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

router.get('/', adminAuthentication, async (req, res) => {
    try {
        const filter = {}
        if (req.query.archived === 'true') filter.archived = true
        else if (req.query.archived !== 'all') filter.archived = { $ne: true }
        if (req.query.status) filter.status = req.query.status
        if (req.query.package) filter.package = req.query.package
        if (req.query.q) {
            filter.$or = [
                { clientName: new RegExp(req.query.q, 'i') },
                { projectName: new RegExp(req.query.q, 'i') },
                { quoteNumber: new RegExp(req.query.q, 'i') },
                { siteLocation: new RegExp(req.query.q, 'i') },
            ]
        }
        const quotes = await ConstructionQuote.find(filter).sort({ updatedAt: -1 })
        return res.status(200).json({ quotes })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

const nextQuoteNumber = async () => {
    const settings = await getSettings()
    const year = new Date().getFullYear()
    const num = String(settings.nextNumber || 1).padStart(4, '0')
    const quoteNumber = `${settings.quotePrefix || 'AVE-Q'}-${year}-${num}`
    settings.nextNumber = (settings.nextNumber || 1) + 1
    await settings.save()
    return quoteNumber
}

const defaultsFromSettings = async () => {
    const settings = await getSettings()
    return {
        preparedBy: settings.preparedBy,
        gstPercent: settings.defaultGstPercent,
        package: settings.defaultPackage,
        inclusions: settings.terms?.inclusions || DEFAULT_TERMS.inclusions,
        exclusions: settings.terms?.exclusions || DEFAULT_TERMS.exclusions,
        specifications: settings.terms?.specifications || DEFAULT_TERMS.specifications,
        timeline: settings.terms?.timeline || DEFAULT_TERMS.timeline,
        warranty: settings.terms?.warranty || DEFAULT_TERMS.warranty,
        clientResponsibilities: settings.terms?.clientResponsibilities || DEFAULT_TERMS.clientResponsibilities,
        additionalConditions: settings.terms?.additionalConditions || DEFAULT_TERMS.additionalConditions,
        priceValidity: settings.terms?.priceValidity || DEFAULT_TERMS.priceValidity,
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
        const quote = await ConstructionQuote.create({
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
        const quote = await ConstructionQuote.findById(req.params.id)
        if (!quote) return res.status(404).json({ error: 'Quotation not found' })
        const versions = await ConstructionQuote.find({
            $or: [{ _id: quote.rootId || quote._id }, { rootId: quote.rootId || quote._id }],
        }).sort({ version: 1 }).select('quoteNumber version status updatedAt grandTotal')
        return res.status(200).json({ quote, versions })
    } catch (error) {
        return res.status(500).json({ error: error.message })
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
        const quote = await ConstructionQuote.findByIdAndUpdate(
            req.params.id,
            withTotals(req.body),
            { new: true }
        )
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
        await ConstructionQuote.findByIdAndDelete(req.params.id)
        return res.status(200).json({ msg: 'Quotation deleted' })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

router.post('/:id/duplicate', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid quotation ID' })
    }
    try {
        const source = await ConstructionQuote.findById(req.params.id).lean()
        if (!source) return res.status(404).json({ error: 'Quotation not found' })
        const quoteNumber = await nextQuoteNumber()
        delete source._id
        const copy = await ConstructionQuote.create({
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
        const source = await ConstructionQuote.findById(req.params.id).lean()
        if (!source) return res.status(404).json({ error: 'Quotation not found' })
        const rootId = source.rootId || source._id
        const latest = await ConstructionQuote.find({
            $or: [{ _id: rootId }, { rootId }],
        }).sort({ version: -1 }).limit(1)
        const version = (latest[0]?.version || source.version || 1) + 1
        delete source._id
        const revision = await ConstructionQuote.create({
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

router.post('/:id/archive', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid quotation ID' })
    }
    try {
        const quote = await ConstructionQuote.findByIdAndUpdate(
            req.params.id,
            { archived: true },
            { new: true }
        )
        if (!quote) return res.status(404).json({ error: 'Quotation not found' })
        return res.status(200).json({ msg: 'Quotation archived', quote })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

module.exports = router
