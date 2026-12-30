const express = require('express')

// Browser writes must originate from the app. Admin mutations also require
// the session-bound CSRF token in adminAuthentication.
function browserWrites(req,res,next) {
    if (['HEAD','GET','OPTIONS'].includes(req.method)) return next()
    const site = req.get('Sec-Fetch-Site')
    const origin = req.get('Origin')
    const local = !process.env.NETLIFY && process.env.NODE_ENV !== 'production'
    const allowed = local
        ? /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
        : origin === 'https://' + req.get('host')
    if ((site && site !== 'same-origin' && !(local && allowed)) || (origin && !allowed)) {
        return res.status(403).json({error:'Please submit from the website.'})
    }
    next()
}

const parse = express.json({limit:'32kb', inflate:false})
function fields(limits) {
    return (req,res,next)=>{
        if (!req.is('application/json')) return res.status(415).json({error:'JSON required.'})
        parse(req,res,err=>{
            if (err) return next(err)
            const body=req.body
            if (!body || Array.isArray(body) || Object.entries(body).some(([key,value])=>
                !Object.hasOwn(limits,key) || typeof value !== 'string' || value.length > limits[key] ||
                /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value) ||
                (!['requirements','roleDescription'].includes(key) && /[\r\n]/.test(value))
            )) return res.status(400).json({error:'Invalid form fields.'})
            next()
        })
    }
}

module.exports = {browserWrites, fields}
