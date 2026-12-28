import React, { useState } from 'react';
import { toast } from 'react-toastify';

const AdminSignUp = () => {

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        role: '',
        roleDescription: '',
        instagramURL: '',
        password: '',
        adminKey: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({ ...prevData, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/auth/admin-signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fullName: formData.fullName,
                    email: formData.email,
                    password: formData.password,
                    role: formData.role,
                    roleDescription: formData.roleDescription,
                    instagramURL: formData.instagramURL,
                    adminKey: formData.adminKey
                })
            });

            const json = await response.json();

            if (response.ok) {
                toast.success(json.msg);
                setFormData({
                    fullName: '',
                    email: '',
                    role: '',
                    roleDescription: '',
                    instagramURL: '',
                    password: '',
                    adminKey: ''
                });
            } else {
                setError(json.error);
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

  return (

    <div className='sign' >

      <div style={{display:"flex"}}>
        <h2 style={{ margin: '1.5vw 0 0 1.5vw',padding:"3px", color: 'palevioletred', fontFamily: 'Tilt Neon' ,borderBottom:"3px solid #4d8ede"}}>
        AVE CONSTRUCTION AND INTERIORS
        </h2>
      </div>

    <div class="admin-outer-container" >
        <div className="input-container m-2" style={{border:"1px solid black",background:"white"}}>
        <h1 style={{padding: '15px 0 0 22px',color: 'palevioletred',fontFamily: 'Tilt Neon',
  }}>Sign Up</h1>
        <form method="POST" encType="multipart/form-data" onSubmit={handleSubmit}>
            <div className="row">
            <div className="col-md-6">
                <div className="form-group m-3">
                <label className="mb-2">Full Name:</label><br />
                <input className="form-control" type="text" name="fullName" id="fullName" value={formData.fullName} onChange={handleChange}  required />
                </div>

                <div className="form-group m-3">
                <label className="mb-2">Email:</label><br />
                <input className="form-control" type="text" name="email" id="email" value={formData.email} onChange={handleChange} required />
                </div>

                <div className="form-group m-3">
                <label className="mb-2">Role: (All Capital)</label><br />
                <input className="form-control" type="text" name="role" id="role" value={formData.role} onChange={handleChange} required />
                </div>

                <div className="form-group m-3">
                <label className="mb-2">Role Description:</label><br />
                <textarea name="roleDescription" className="form-control" id="body" rows="5" value={formData.roleDescription} onChange={handleChange} required placeholder="Give a brief description for your role"></textarea>
                </div>
            </div>

            <div className="col-md-6">
                <div className="form-group m-3">
                <label className="mb-2">Instagram URL:</label><br />
                <input className="form-control" type="text" name="instagramURL" id="instagramURL" value={formData.instagramURL} onChange={handleChange} />
                </div>

                <div className="form-group m-3">
                <label className="mb-2">Password:</label><br />
                <input className="form-control" type="password" name="password" id="password" value={formData.password} onChange={handleChange} required />
                </div>

                <div className="form-group m-3">
                <label className="mb-2" style={{ backgroundColor: 'rgb(52, 239, 52)', padding: '0px 10px', borderRadius: '5px' }}>Admin Key:</label><br />
                <input className="form-control" type="text" name="adminKey" id="adminKey" value={formData.adminKey} onChange={handleChange} required />
                </div>

                <div className="form-group">
                <button type="submit" disabled={loading} className="login-button">
                    {loading ? 'Creating Account...' : 'Sign Up'}
                </button>
                </div>

                {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
            </div>
            </div>
        </form>
        </div>
    </div>
    </div>

  );
};

export default AdminSignUp;
