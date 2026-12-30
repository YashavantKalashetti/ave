const mongoose = require('mongoose')

const application = new mongoose.Schema({
    name: { type:String, required:true, maxlength:100 },
    email: { type:String, required:true, lowercase:true, trim:true, unique:true },
    resume: { type:Buffer, required:true, select:false }
}, { timestamps:true, versionKey:false })

module.exports = mongoose.model('CareerApplication', application)
