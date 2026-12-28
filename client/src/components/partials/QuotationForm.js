import React, { useState } from 'react';
import { toast } from 'react-toastify';
import Loader from 'react-js-loader'
import Loading from './Loader';

import OTPInput, { ResendOTP } from "otp-input-react";


const QuotationForm = () => {

  const [formData, setFormData] = useState({
    name: '',
    location: '',
    dimensions: '',
    requirements: '',
    email: '',
    mobileNo: '',
    password: '',
    showPassword: false,
  });

  const [otpVerification, setOtpVerification] = useState(false)
  const [OTP, setOTP] = useState("");

  const [serverOTP, setServerOTP] = useState('')

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleTogglePassword = () => {
    setFormData((prevData) => ({ ...prevData, showPassword: !prevData.showPassword }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true)
      setError('')
      const response = await fetch("/api/auth/get-otp",{
        method:"POST",
        headers : {'Content-Type': 'application/json'},
        body: JSON.stringify(formData)
      })

      if(response.ok){
        const { OTP } = await response.json()
        console.log("OTP: ",OTP)
        setServerOTP(OTP)
        setOtpVerification(true)
      }else{
        const { error } = await response.json()
        setError(error)
      }
    } catch (error) {
      setError(error.message)
    }finally{
      setLoading(false)
    }

  };

  const verifyOTP = async ()=>{
    if(serverOTP != OTP){
      window.alert("Invalid OTP")
      return;
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch("/api/data/quotation",{
        method:"POST",
        headers : {'Content-Type': 'application/json'},
        body: JSON.stringify(formData)
      })

      if(response.ok){
        // const { msg } = await response.json()
          setFormData((prevData)=>({
            name: '',
            location: '',
            dimensions: '',
            requirements: '',
            email: '',
            mobileNo: '',
          }))
          setOtpVerification(false)
          toast.success("Quotation is Submitted.")
      }else if(!response.ok){
        const { error } = await response.json()
        setError(error)
      }
    } catch (error) {
      setError(error.message)
    }finally{
      setLoading(false)
    }
  }

  const renderTime = (remainingTime) => {
    return <span>{remainingTime} seconds remaining</span>;
  };

  const renderButton = (buttonProps) => {
    return (
      <div>
        <button onClick={verifyOTP} style={{padding:"5px", marginLeft:"10px"}} {...buttonProps}>Resend</button>
      </div>
    )
  };

  if(otpVerification){
    return(
      <div className="construction-form-container dflex-jac" style={{flexDirection:'column'}}>
        <h5 className='m-3'>Please Verify the OTP sent to your Email</h5>
        <div className='dflex-jac' style={{maxWidth:'90vw', overflow:"hidden",flexWrap: 'wrap'}}>
          <OTPInput value={OTP} onChange={setOTP} autoFocus OTPLength={6} otpType="number" disabled={false} secure />
          <button onClick={verifyOTP} className='custom-button m-2'>Submit</button>
        </div>
        <ResendOTP className='mt-3 dflex-jac' renderButton={renderButton} renderTime={renderTime} />
      </div>
    )
  }

  return (
    <div className="construction-form-container" >
      {
        loading ?
        <Loading bgColor={"white"} color={"white"} title="Submitting ✋✋" />
        :

        <form className='quotation-form' onSubmit={handleSubmit}>
        <label className='q-form_label '>
          Name:
          <input className='input-areas' type="text" name="name" value={formData.name} onChange={handleChange} required/>
        </label>
        
        <label className='q-form_label '>
          Email:
          <input className='input-areas' type="email" name="email" value={formData.email} onChange={handleChange} required />
        </label>
        <label className='q-form_label '>
          Location:
          <input className='input-areas' type="text" name="location" value={formData.location} onChange={handleChange} required />
        </label>
        <label className='q-form_label '>
          Dimensions of House:
          <input className='input-areas' type="text" name="dimensions" value={formData.dimensions} onChange={handleChange} required />
        </label>
        
        <label className='q-form_label '>
          Mobile No:
          <input className='input-areas' type="number" name="mobileNo" value={formData.mobileNo} onChange={handleChange} required />
        </label>
        {/* <label className='q-form_label '>
          Password:
          <div style={{display: 'flex'}}>
          <input className='input-areas'
            type={formData.showPassword ? 'text' : 'password'}
            name="password"
            value={formData.password}
            onChange={handleChange} required
          />
          <button className='p-toggle' type="button" onClick={handleTogglePassword}>
            {formData.showPassword ? 'Hide' : 'Show'}
          </button>
          </div>
        </label> */}
        <label>

        </label>
        <label className='q-form_label'>
          Description of Requirements:
          <textarea className='text-area' rows={5} name="requirements" value={formData.requirements} onChange={handleChange} required />
        </label>
        <label style={{ visibility: 'hidden',width: 0, height: 0 }}>
            <input
              type="text"
              name="hiddenField"
            />
        </label>
        <button className='q-form-button' type="submit">Submit</button>
        <h5 className='mt-2' style={{color:"red"}}>{error}</h5>
      </form>
      }
    </div>
  );
};

export default QuotationForm;
