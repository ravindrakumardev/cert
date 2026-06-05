import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { UserPlus, Key, Mail, User, Award, Loader2 } from 'lucide-react';

export default function Register() {
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [techCourse, setTechCourse] = useState('');
  const [mobileNo, setMobileNo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await apiFetch('/auth/register.php', {
        method: 'POST',
        body: JSON.stringify({ 
          first_name: firstName, 
          middle_name: middleName, 
          last_name: lastName, 
          tech_course: techCourse, 
          mobile_no: mobileNo, 
          email, 
          password 
        }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess(data.message || 'Registered! Redirecting to login...');
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        setError(data.message || 'Registration failed.');
      }
    } catch (err) {
      setError('Connection failed. Verify your server settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container flex-center" style={{ padding: '40px 20px', minHeight: '100vh' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '40px 30px', textAlign: 'center' }}>
        <div className="flex-center" style={{ width: '60px', height: '60px', background: 'var(--secondary-glow)', borderRadius: '50%', margin: '0 auto 20px', color: 'var(--secondary)' }}>
          <Award size={32} />
        </div>
        
        <h2 style={{ marginBottom: '8px', fontSize: '1.8rem', fontWeight: 700 }} className="gradient-text">Create Account</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '30px' }}>Join us to secure your certificates</p>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', fontSize: '0.85rem', textAlign: 'left' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: '#34d399', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', fontSize: '0.85rem', textAlign: 'left' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleRegister}>
          {/* First Name */}
          <div className="form-group">
            <label className="form-label">First Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="form-input" 
                style={{ paddingLeft: '45px' }}
                placeholder="First Name" 
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required 
              />
            </div>
          </div>

          {/* Middle Name */}
          <div className="form-group">
            <label className="form-label">Middle Name (Optional)</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="form-input" 
                style={{ paddingLeft: '45px' }}
                placeholder="Middle Name" 
                value={middleName}
                onChange={(e) => setMiddleName(e.target.value)}
              />
            </div>
          </div>

          {/* Last Name */}
          <div className="form-group">
            <label className="form-label">Last Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="form-input" 
                style={{ paddingLeft: '45px' }}
                placeholder="Last Name" 
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required 
              />
            </div>
          </div>

          {/* Tech Course */}
          <div className="form-group">
            <label className="form-label">Tech Course</label>
            <div style={{ position: 'relative' }}>
              <Award size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="form-input" 
                style={{ paddingLeft: '45px' }}
                placeholder="e.g. Java Programming, DevOps" 
                value={techCourse}
                onChange={(e) => setTechCourse(e.target.value)}
                required 
              />
            </div>
          </div>

          {/* Mobile No */}
          <div className="form-group">
            <label className="form-label">Mobile Number</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
              <input 
                type="tel" 
                className="form-input" 
                style={{ paddingLeft: '45px' }}
                placeholder="Mobile Number" 
                value={mobileNo}
                onChange={(e) => setMobileNo(e.target.value)}
                required 
              />
            </div>
          </div>

          {/* Email Address */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
              <input 
                type="email" 
                className="form-input" 
                style={{ paddingLeft: '45px' }}
                placeholder="you@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group" style={{ marginBottom: '30px' }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Key size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                className="form-input" 
                style={{ paddingLeft: '45px' }}
                placeholder="At least 6 characters" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
          </div>

          <button type="submit" className="gradient-btn" style={{ width: '100%', padding: '14px' }} disabled={loading}>
            {loading ? <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> : <>Register <UserPlus size={18} /></>}
          </button>
        </form>

        <p style={{ marginTop: '25px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          Already have an account? <Link to="/dashboard" style={{ fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
