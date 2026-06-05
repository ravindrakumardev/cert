import React, { useState, useEffect } from 'react';
import { apiFetch, FILE_BASE } from '../utils/api';
import { Search, Award, CheckCircle, XCircle, Download, ArrowLeft, Loader2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

export default function VerifyCertificate() {
  const [certId, setCertId] = useState('');
  const [loading, setLoading] = useState(false);
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const queryId = searchParams.get('id');

  useEffect(() => {
    if (queryId) {
      const formattedId = queryId.trim().toUpperCase();
      setCertId(formattedId);
      performVerification(formattedId);
    }
  }, [queryId]);

  const performVerification = async (idToVerify) => {
    setLoading(true);
    setError('');
    setCertificate(null);

    try {
      const res = await apiFetch(`/verify.php?id=${encodeURIComponent(idToVerify.trim())}`);
      const data = await res.json();

      if (data.success) {
        setCertificate(data.certificate);
      } else {
        setError(data.message || 'Verification failed. Certificate not found.');
      }
    } catch (err) {
      setError('An error occurred during verification. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (!certId.trim()) return;
    performVerification(certId);
  };

  return (
    <div className="page-container flex-center" style={{ padding: '40px 20px' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '700px', padding: '40px 30px' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'between', marginBottom: '30px' }}>
          <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <ArrowLeft size={16} /> Back to Login
          </Link>
          <div className="flex-center" style={{ gap: '8px', marginLeft: 'auto' }}>
            <Award size={24} style={{ color: 'var(--primary)' }} />
            <span style={{ fontWeight: 700, fontSize: '1rem' }} className="gradient-text">INTERN CERTIFY</span>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '35px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '10px' }} className="gradient-text">Verify Authenticity</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Enter the unique certificate reference number to validate credentials.</p>
        </div>

        <form onSubmit={handleVerify} style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="form-input" 
              style={{ paddingLeft: '45px', textTransform: 'uppercase' }}
              placeholder="e.g. CERT-2026-A1B2C3" 
              value={certId}
              onChange={(e) => setCertId(e.target.value)}
              required 
            />
          </div>
          <button type="submit" className="gradient-btn" style={{ padding: '0 25px' }} disabled={loading}>
            {loading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : 'Verify'}
          </button>
        </form>

        {error && (
          <div className="glass-panel" style={{ background: 'rgba(239, 68, 68, 0.05)', borderColor: '#ef4444', padding: '25px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <XCircle size={48} style={{ color: '#ef4444', marginBottom: '15px', display: 'inline-block' }} />
            <h3 style={{ color: '#f87171', fontWeight: 600, marginBottom: '8px' }}>Verification Failed</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{error}</p>
          </div>
        )}

        {certificate && (
          <div className="glass-panel" style={{ background: 'rgba(16, 185, 129, 0.03)', borderColor: '#10b981', padding: '30px', borderRadius: 'var(--radius-md)', animation: 'fadeIn 0.3s ease-out' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '20px', color: '#10b981' }}>
              <CheckCircle size={32} />
              <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Credential Verified</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', margin: '20px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '20px 0' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', marginBottom: '4px' }}>Recipient Name</span>
                <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{certificate.recipient_name}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', marginBottom: '4px' }}>Course Title</span>
                <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{certificate.course_name}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', marginBottom: '4px' }}>Issue Date</span>
                <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{new Date(certificate.issue_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', marginBottom: '4px' }}>Certificate ID</span>
                <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{certificate.certificate_id}</strong>
              </div>
            </div>

            <div style={{ margin: '25px 0', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <img 
                src={`${FILE_BASE}${certificate.image_path}`} 
                alt="Certificate" 
                style={{ width: '100%', height: 'auto', display: 'block' }} 
              />
            </div>

            <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
              <a 
                href={`${FILE_BASE}${certificate.image_path}`} 
                target="_blank" 
                rel="noreferrer"
                download={`certificate_${certificate.certificate_id}.png`}
                className="gradient-btn" 
                style={{ flex: 1, textDecoration: 'none' }}
              >
                <Download size={18} /> Download Image
              </a>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
