const mongoose = require('mongoose')
const { createHmac } = require('node:crypto')

const bucket = new mongoose.Schema({
    _id: String,
    hits: [Date],
    expires: { type: Date, expires: 0 },
}, { versionKey: false })
const Requests = mongoose.model('ApiRequestWindow', bucket)
const windowMs = 60000

module.exports = async function rateLimit(req, res, next) {
    if (req.method === 'OPTIONS') return next()
    // Only trust the platform header on requests from the Netlify adapter.
    const address = (req.apiGateway && req.get('x-nf-client-connection-ip')) || req.ip
    const route = req.path.toLowerCase().replace(/\/+$/, '').replace(/\/[a-f0-9]{24}(?=\/|$)/g, '/:id')
    const key = createHmac('sha256', process.env.COOKIE_SIGNATURE)
        .update(JSON.stringify([address, req.method, route])).digest('hex')
    const now = Date.now()
    try {
        // Atomically admit a hit only if the tenth most recent one has expired.
        await Requests.updateOne({
            _id: key,
            $or: [{ 'hits.9': { $exists: false } }, { 'hits.9': { $lte: new Date(now - windowMs) } }]
        }, {
            $push: { hits: { $each: [new Date(now)], $sort: -1, $slice: 10 } },
            $set: { expires: new Date(now + windowMs * 2) }
        }, { upsert: true, setDefaultsOnInsert: false })
        return next()
    } catch (err) {
        // A full bucket cannot match, and its unique key prevents a second bucket.
        if (err.code === 11000) {
            res.set('Retry-After', '60')
            return res.status(429).json({ error: 'Too many requests. Please try again in one minute.' })
        }
        return res.status(503).json({ error: 'Request check unavailable. Please try again shortly.' })
    }
}
