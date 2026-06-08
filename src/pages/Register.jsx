import { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import './Auth.css';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('Solo Attorney');
  const [avatar, setAvatar] = useState(null);
  const [dpdpaConsent, setDpdpaConsent] = useState(false);
  const [error, setError] = useState(null);
  
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  // Force clean slate when visiting register page
  useEffect(() => {
    localStorage.clear();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('password', password);
      formData.append('userType', userType);
      formData.append('dpdpaConsent', dpdpaConsent);
      if (avatar) {
        formData.append('avatar', avatar);
      }

      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Registration failed';
      setError(errorMsg);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Create an Account</h2>
        <p className="subtitle">Join LexDraft Pro to manage contracts.</p>
        
        {error && <div className="auth-error">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              minLength="6"
            />
          </div>
          <div className="form-group">
            <label>User Role</label>
            <select 
              value={userType} 
              onChange={(e) => setUserType(e.target.value)} 
              required
              className="auth-select"
            >
              <option value="Solo Attorney">Solo Attorney</option>
              <option value="In-House Legal Counsel">In-House Legal Counsel</option>
              <option value="SME Founder / CEO">SME Founder / CEO</option>
              <option value="Contract Manager">Contract Manager</option>
            </select>
          </div>
          <div className="form-group">
            <label>Profile Picture (Optional)</label>
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => setAvatar(e.target.files[0])} 
              className="auth-file-input"
            />
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginTop: '10px' }}>
            <input 
              type="checkbox" 
              id="dpdpaConsent"
              checked={dpdpaConsent}
              onChange={(e) => setDpdpaConsent(e.target.checked)}
              required
              style={{ marginTop: '4px' }}
            />
            <label htmlFor="dpdpaConsent" style={{ fontSize: '12px', lineHeight: '1.5', color: '#475569', fontWeight: 'normal' }}>
              I agree to the Terms of Service and explicitly consent to the collection and processing of my personal data in compliance with the Digital Personal Data Protection Act (DPDPA) 2023.
            </label>
          </div>
          <button type="submit" className="btn-primary">Register</button>
        </form>
        
        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign In here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
