require('dotenv').config()

const cookieParser = require("cookie-parser");
const express = require("express");
const mongoose = require('mongoose');
const path = require('path')
const cors = require('cors')

const homeRoute = require("./routes/home")
const dataRoute = require("./routes/data")
const partnersRoute = require("./routes/partners")
const testimonialsRoute = require("./routes/testimonials")
const boqRoute = require("./routes/boq")
const quotesRoute = require("./routes/quotes")
const villaQuotesRoute = require("./routes/villaQuotes")
const interiorQuotesRoute = require("./routes/interiorQuotes")

const app = express();
const PORT = process.env.PORT || 8000
const MONGO_URL = process.env.MONGO_URL
if (!MONGO_URL) throw new Error('MONGO_URL is required')
if (!process.env.COOKIE_SIGNATURE) throw new Error('COOKIE_SIGNATURE is required')

app.set('view engine','ejs');
app.set('views', path.resolve('./views'))

app.disable('x-powered-by')
app.use('/api', (req,res,next)=>{
    res.set({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'})
    next()
})
if (!process.env.NETLIFY && process.env.NODE_ENV !== 'production') app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true
}))
const {browserWrites, fields} = require('./middlewares/publicForms')
app.set('query parser','simple')
app.use('/api', browserWrites, require('./middlewares/rateLimit'))
app.use('/api',(req,res,next)=>{
    if (Object.entries(req.query).some(([key,value])=> !/^[a-zA-Z0-9_-]+$/.test(key) ||
        typeof value !== 'string' || value.length > 512)) return res.status(400).json({error:'Invalid query.'})
    next()
})
app.post('/api/careers', fields({name:100,email:254,resumeUrl:2048}))
app.post('/api/data/quotation', fields({name:100,email:254,mobileNo:24,location:200,dimensions:120,requirements:4000}))
app.post('/api/auth/admin-signin', fields({email:254,password:1024}))
app.post('/api/auth/admin-signup', fields({fullName:100,email:254,password:1024,role:100,roleDescription:1000,adminKey:1024,instagramURL:2048}))
app.use(express.static(path.resolve('./public')))
app.use(express.urlencoded({ extended: false }))
app.use(cookieParser())
app.use(express.json({ limit: '8mb' }))
// Client requests supply data fields only. MongoDB operators belong in server queries.
app.use('/api', (req,res,next)=>{
    const pending = [req.body]
    while (pending.length) {
        const item = pending.pop()
        if (!item || typeof item !== 'object') continue
        for (const key of Object.keys(item)) {
            if (key.startsWith('$') || key === '__proto__' || key === 'prototype' || key === 'constructor') {
                return res.status(400).json({error:'Invalid request fields.'})
            }
            pending.push(item[key])
        }
    }
    next()
})

app.use('/api/about', require('./routes/about'))
app.use('/api/careers', require('./routes/careers'))
app.use('/api/auth/', homeRoute)
app.use('/api/data/', dataRoute)
app.use('/api/tours', require('./routes/tours').router)
app.use('/api/partners/', partnersRoute)
app.use('/api/testimonials/', testimonialsRoute)
app.use('/api/boq/', boqRoute)
app.use('/api/complete-boq', require('./routes/completeBoq'))
app.use('/api/quotes/', quotesRoute)
app.use('/api/villa-quotes/', villaQuotesRoute)
app.use('/api/interior-quotes/', interiorQuotesRoute)

app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' })
})

app.use((err,req,res,next)=>{
    if (res.headersSent) return next(err)
    const status = err.status === 415 ? 415 : err.status === 413 ? 413 : err.status === 400 || err.name === 'MulterError' ? 400 : 500
    res.status(status).json({error:status === 500 ? 'Unable to process request.' : 'Invalid request or upload.'})
})

function started() {
    console.log('Connecting to MongoDB...')
    mongoose
        .connect(MONGO_URL)
        .then(() => {
            console.log('Connected to DB successfully');
            app.listen(PORT, () => {
                console.log(`Server started at port ${PORT}`)
            })
        })
        .catch((e) => console.error("MongoDB connection failed", e.name))
}

if (require.main === module) started()
module.exports = app
