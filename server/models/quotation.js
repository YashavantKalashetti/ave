const mongoose = require('mongoose')

const quotationSchema = mongoose.Schema({
    name:{
        type: String,
        required: true
    },
    mobileNo: {
        type: Number,
        required: true
    },
    email: {
        type: String,
        lowercase: true,
    },
    location:{
        type: String,
        required: true
    },
    requirements:{
        type: String,
        required: true
    },
    dimensions:{
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'completed'],
        default: 'pending'
    }
}, { timestamps: true })

const Quotation = mongoose.model("Quotation",quotationSchema)

module.exports = Quotation