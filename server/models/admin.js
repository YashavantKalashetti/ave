const mongoose = require("mongoose")
const Crypto = require('crypto')
const {isEmail} = require('validator')
const bcrypt = require('bcrypt')

const adminSchema = mongoose.Schema({
    fullName: {
        type : String,
        required: true
    },
    email: {
        type: String,
        required: [true,"Please enter an Email id"],
        unique: true,
        lowercase: true,
        validate: [isEmail,"Please enter a valid email."]
    },
    password: {
        type: String,
        required: true,
        minlength: [6,"Minimum password length is 6"]
    },
    accessPermission : {
        type: String,
        default: 'ADMIN'
    },
    description:{
        type: String,
        required: true
    },
    role: {
        type: String,
        required: true,
        uppercase: true
    },
    profileImage: {
        type: String,
        default: '/images/default_2.png'
    },
    instagramURL: {
        type: String
    }
},{timestamps : true})

adminSchema.pre("save",async function(next){
    const user = this;

    try {

        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(user.password, salt);

    } catch (error) {
        throw new Error("user cannot be created")
    }

    next();
})

const Admin = mongoose.model('Admin', adminSchema);


module.exports = Admin;