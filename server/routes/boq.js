const express = require('express')
const mongoose = require('mongoose')
const adminAuthentication = require('../middlewares/adminAuthentication')
const Boq = require('../models/boq')
const BoqTemplate = require('../models/boqTemplate')

const router = express.Router()

const ALLOWED = [
    'title', 'clientName', 'clientPhone', 'clientEmail', 'location',
    'plotSize', 'notes', 'basePackage', 'items', 'taxPercent', 'status',
]

const pickPayload = (body = {}) => {
    const payload = {}
    ALLOWED.forEach((key) => {
        if (body[key] !== undefined) payload[key] = body[key]
    })
    return payload
}

const lineAmount = (item) => {
    const qty = Number(item.quantity) || 0
    const area = Number(item.area) || 0
    const rate = Number(item.rate) || 0
    const measure = area > 0 ? qty * area : qty
    return Math.round(measure * rate * 100) / 100
}

const withTotals = (body) => {
    const payload = pickPayload(body)
    const items = (payload.items || []).map((item) => ({
        category: item.category || '',
        description: item.description || '',
        packageKey: item.packageKey || 'custom',
        unit: item.unit || 'Nos',
        quantity: Number(item.quantity) || 0,
        area: Number(item.area) || 0,
        rate: Number(item.rate) || 0,
        amount: lineAmount(item),
        custom: Boolean(item.custom),
        rowIndex: Number.isFinite(Number(item.rowIndex)) ? Number(item.rowIndex) : -1,
    }))
    const subtotal = Math.round(items.reduce((sum, item) => sum + (item.amount || 0), 0) * 100) / 100
    const taxPercent = Number(payload.taxPercent) || 0
    const taxAmount = Math.round(subtotal * taxPercent) / 100
    const grandTotal = Math.round((subtotal + taxAmount) * 100) / 100
    return { ...payload, items, taxPercent, subtotal, taxAmount, grandTotal }
}

const templatePayload = (body = {}) => {
    const totals = withTotals({
        title: body.title,
        notes: body.notes,
        basePackage: body.basePackage,
        taxPercent: body.taxPercent,
        items: body.items,
    })
    return {
        key: 'default',
        title: totals.title || 'BOQ / Quotation',
        notes: totals.notes || '',
        basePackage: totals.basePackage || 'standard',
        items: totals.items,
        taxPercent: totals.taxPercent,
        subtotal: totals.subtotal,
        taxAmount: totals.taxAmount,
        grandTotal: totals.grandTotal,
    }
}

router.get('/template', adminAuthentication, async (req, res) => {
    try {
        const template = await BoqTemplate.findOne({ key: 'default' })
        return res.status(200).json({ template: template || null })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

router.put('/template', adminAuthentication, async (req, res) => {
    try {
        if (!req.body.items?.length) {
            return res.status(400).json({ error: 'Add at least one item before saving the default template' })
        }
        const template = await BoqTemplate.findOneAndUpdate(
            { key: 'default' },
            templatePayload(req.body),
            { upsert: true, new: true, setDefaultsOnInsert: true }
        )
        return res.status(200).json({ msg: 'Default BOQ template saved', template })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

router.delete('/template', adminAuthentication, async (req, res) => {
    try {
        await BoqTemplate.findOneAndDelete({ key: 'default' })
        return res.status(200).json({ msg: 'Default template cleared' })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

router.get('/', adminAuthentication, async (req, res) => {
    try {
        const boqs = await Boq.find().sort({ updatedAt: -1 })
        return res.status(200).json({ boqs })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

router.get('/:id', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid BOQ ID' })
    }
    try {
        const boq = await Boq.findById(req.params.id)
        if (!boq) return res.status(404).json({ error: 'BOQ not found' })
        return res.status(200).json({ boq })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

router.post('/', adminAuthentication, async (req, res) => {
    try {
        if (!req.body.clientName?.trim()) {
            return res.status(400).json({ error: 'Client name is required' })
        }
        const boq = await Boq.create(withTotals(req.body))
        return res.status(201).json({ msg: 'BOQ saved', boq })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

router.patch('/:id', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid BOQ ID' })
    }
    try {
        if (!req.body.clientName?.trim()) {
            return res.status(400).json({ error: 'Client name is required' })
        }
        const boq = await Boq.findByIdAndUpdate(req.params.id, withTotals(req.body), { new: true })
        if (!boq) return res.status(404).json({ error: 'BOQ not found' })
        return res.status(200).json({ msg: 'BOQ updated', boq })
    } catch (error) {
        return res.status(400).json({ error: error.message })
    }
})

router.delete('/:id', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid BOQ ID' })
    }
    try {
        const deleted = await Boq.findByIdAndDelete(req.params.id)
        if (!deleted) return res.status(404).json({ error: 'BOQ not found' })
        return res.status(200).json({ msg: 'BOQ deleted' })
    } catch (error) {
        return res.status(500).json({ error: error.message })
    }
})

module.exports = router
