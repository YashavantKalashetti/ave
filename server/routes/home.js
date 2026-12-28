require('dotenv').config()

const { Router } = require('express')
const Admin = require('../models/admin')
const bcrypt = require('bcrypt')
const { isEmail } = require('validator')
const generateOTP = require('../services/GenerateOTP')
const sendEmail = require('../services/NodeMailer')
const { signAdminToken } = require('../services/jwtAuth')

const router = Router()


router.post('/admin-signin', async (req,res)=>{
    let { email, password } = req.body

    const user = await Admin.findOne({email})

    if(!user) {
        return res.status(400).json({error : "No user exists"})
    }

    const auth = await bcrypt.compare(password, user.password)

    if(auth){
        const token = signAdminToken(user)
        return res.status(200).json({ email, token, isAdmin: true })
    }

    return res.status(400).json({error : "Incorrect password"})

})

router.post('/admin-signup',async (req,res)=>{
    let { fullName, email, password, role, roleDescription, adminKey, instagramURL } = req.body;

    // console.log("A new user created")

    if(!process.env.ADMIN_KEY || adminKey !== process.env.ADMIN_KEY ){
        return res.status(401).json({
            error : "Wrong Admin Key"
        })
    }

    try {

        await Admin.create({
            fullName,
            email,
            password,
            role,
            description: roleDescription,
            instagramURL
        });

    } catch (err) {
        const {email, password} = handelError(err)
        return res.status(400).json({error: email? email : password})
    }

    return res.status(201).json({msg: "Account has been created sucessfully"})

})

router.post('/get-otp', async(req,res)=>{

    const { email } = req.body

    try {

        if(!isEmail(email)){
            return res.status(400).json({error : "Enter a valid Email"})
        }
    
        const OTP = generateOTP();
       
        
        var mailOptions = {
            from: process.env.EMAIL_NODEMAILER,
            to: email,
            subject: 'Verify OTP to Get Quotation.',
            text: `Welcome to our website. Your OTP is ${OTP}`
        };

        let emailError = null;
    
        await sendEmail(mailOptions)
            .then(info => {
                // console.log('Email sent:', info.response);
            })
            .catch(error => {
                // console.error('Email sending failed:', error);
                emailError = error
            });

        if(emailError){
            console.log(error)
            return res.status(400).json({error:"Invalid Request"})
        }


        return res.status(200).json({OTP})

        
    } catch (error) {
        console.log(error.message)
        return res.status(400).json({error:"Invalid Request"})
    }
})


const handelError = (err)=>{
    console.log(err.message, err.code)

    let errors = {email: '', password: ''}

    if(err.code === 11000){
        errors.email = "User with this email already exists."
        return errors;
    }

    if(err.message.includes('User validation failed')){
        Object.values(err.errors).forEach(({properties})=>{
            errors[properties.path] = properties.message;
        });
    }
    return errors;
}

module.exports = router;
