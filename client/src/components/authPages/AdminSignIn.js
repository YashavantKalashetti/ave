import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';


const AdminSignIn = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState()
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { dispatch } = useContext(AuthContext)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true)
    setError('')

    const response = await fetch("/api/auth/admin-signin", {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })

    const json = await response.json()

    if (!response.ok) {
      setLoading(false)
      setError(json.error)
    }

    if (response.ok) {
      dispatch({ type: 'LOGIN', payload: json })
      toast.success("Logged in successfully")
      setLoading(false)
      navigate('/admin/quotations')
    }
  };

  return (
    <div className='sign'>

      <h2 style={{ margin: '1.5vw 0 0 1.5vw', color: 'palevioletred', fontFamily: 'Tilt Neon' }}>
      AVE CONSTRUCTION AND INTERIORS
      </h2>

    <div className="outer-container">
      <div className="inner-container">
        <h1 style={{ padding: '15px 0 0 22px', color: '#248cd2', fontFamily: 'Tilt Neon' }}>Sign In</h1>
        <div className="input-container m-2">
          <form action="/auth/signin" method="post" onSubmit={handleSubmit}>
            <div className="form-group m-3">
              <label className="mb-2">Email:</label><br />
              <input type="text" name="email" value={email} onChange={(e) => setEmail(e.target.value)} required /><br />
            </div>

            <div className="form-group m-3">
              <label className="mb-2">Password:</label><br />
              <input type="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            <div className="form-group">
              <button disabled={loading} type="submit" className="login-button">Log In</button>
            </div>

            {error && <p>{error}</p>}
          </form>

          <hr />

          <span className='create' style={{ display: 'flex', justifyContent: 'space-between', alignContent: 'space-between'}}>
            <p>Need an admin account?</p>
            <p className="create-account"><Link to="/admin/signup" style={{ textDecoration: 'none' }}>Register here</Link></p>
          </span>

        </div>
      </div>
    </div>


    </div>
  );
};

export default AdminSignIn;
