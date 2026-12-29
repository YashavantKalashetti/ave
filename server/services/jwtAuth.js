require('dotenv').config()
const jwt = require('jsonwebtoken')

const jwtSecret = () => {
    const secret = String(process.env.COOKIE_SIGNATURE || '').trim()
    if (!secret) {
        throw new Error('COOKIE_SIGNATURE is not set')
    }
    return secret
}

const extractToken = (req) => {
    const header = req.headers.authorization || req.headers.Authorization || ''
    if (typeof header === 'string' && header.startsWith('Bearer ')) {
        return header.slice(7).trim()
    }
    if (typeof req.headers['x-access-token'] === 'string') {
        return req.headers['x-access-token'].trim()
    }
    if (req.body && typeof req.body.token === 'string') {
        return req.body.token.trim()
    }
    return ''
}

const signAdminToken = (admin) =>
    jwt.sign(
        { _id: String(admin._id), isAdmin: true },
        jwtSecret(),
        { expiresIn: '8h' }
    )

const verifyAdminToken = (token) => jwt.verify(String(token || '').trim(), jwtSecret(), { algorithms: ['HS256'], maxAge: '8h' })

module.exports = {
    extractToken,
    signAdminToken,
    verifyAdminToken,
}
