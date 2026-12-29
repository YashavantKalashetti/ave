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

app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true
}))
app.use('/api', require('./middlewares/rateLimit'))
app.use(express.static(path.resolve('./public')))
app.use(express.urlencoded({ extended: false }))
app.use(cookieParser())
app.use(express.json({ limit: '8mb' }))

app.get('/upload', (req, res) => {
    res.render('fileUploads')
})

app.post('/', (req, res) => {
    console.log({...req.body})
    res.render('fileUploads')
})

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
        .catch((e) => console.log(`MongoDB connection error: ${e.message}`))
}

if (require.main === module) started()
module.exports = app
