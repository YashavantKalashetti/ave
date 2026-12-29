require('dotenv').config()

const Admin = require('../models/admin')
const { extractToken, verifyAdminToken } = require('../services/jwtAuth')

const adminAuthentication = async (req, res, next) => {
    const token = extractToken(req)

    if (!token) {
        return res.status(401).json({ error: 'Admin access required. Please sign in.' })
    }

    try {
        const { _id, isAdmin, csrf } = verifyAdminToken(token)

        if (!isAdmin || !_id || !csrf) {
            return res.status(403).json({ error: 'Access denied. Admins only.' })
        }

        if (!['GET','HEAD'].includes(req.method) && req.get('X-CSRF-Token') !== csrf) {
            return res.status(403).json({error:'Session changed. Refresh and try again.'})
        }
        req.csrf = csrf
        const admin = await Admin.findOne({ _id }).select({ _id: 1, email: 1, role: 1 })

        if (!admin) {
            return res.status(403).json({ error: 'Access denied. Admins only.' })
        }

        req.admin = admin
        next()
    } catch (error) {
        console.error('Admin JWT error:', error.name, error.message)
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Invalid or expired token. Please sign in again.' })
        }
        return res.status(401).json({ error: 'Invalid or expired token. Please sign in again.' })
    }
}

module.exports = adminAuthentication
