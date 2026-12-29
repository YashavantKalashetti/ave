require('dotenv').config()
const jwt = require('jsonwebtoken')

const jwtSecret = () => {
    const secret = String(process.env.COOKIE_SIGNATURE || '').trim()
    if (!secret) {
        throw new Error('COOKIE_SIGNATURE is not set')
    }
    return secret
}

const secure = Boolean(process.env.NETLIFY || process.env.NODE_ENV === 'production')
const cookieName = secure ? '__Host-ave-admin' : 'ave-admin-dev'
const cookieOptions = { httpOnly:true, secure, sameSite:'strict', path:'/' }
const extractToken = req => req.cookies?.[cookieName]
const setSession = (res,token) => res.cookie(cookieName,token,{...cookieOptions,maxAge:8*3600000})
const clearSession = res => res.clearCookie(cookieName,cookieOptions)

const signAdminToken = (admin) =>
    jwt.sign(
        { _id: String(admin._id), isAdmin: true, csrf: require("node:crypto").randomBytes(32).toString("hex") },
        jwtSecret(),
        { expiresIn: '8h' }
    )

const verifyAdminToken = (token) => jwt.verify(String(token || '').trim(), jwtSecret(), { algorithms: ['HS256'], maxAge: '8h' })

module.exports = {
    extractToken, setSession, clearSession,
    signAdminToken,
    verifyAdminToken,
}
