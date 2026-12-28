const mongoose = require('mongoose')

const partnerSchema = mongoose.Schema({
    logo: {
        type: String,
        required: true
    }
}, { timestamps: true })

const Partner = mongoose.model('Partner', partnerSchema)

module.exports = Partner
