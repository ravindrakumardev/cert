import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, FILE_BASE, setAuthToken } from '../../utils/api';
import { Award, LogOut, Download, Eye, Calendar, ShieldCheck, Loader2, CheckCircle2, Clock, X, Play, BookOpen } from 'lucide-react';

export default function UserDashboard() {
  const [certs, setCerts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [activeTab, setActiveTab] = useState('certificates');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [selectedCourseInfo, setSelectedCourseInfo] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      // Fetch authenticated user info
      const meRes = await apiFetch('/auth/me.php');
      const meData = await meRes.json();
      if (meData.success) {
        setUser(meData.user);
      } else {
        navigate('/dashboard');
        return;
      }

      // Fetch user certificates
      const cRes = await apiFetch('/admin/certificates.php'); 
      const cData = await cRes.json();
      if (cData.success) {
        setCerts(cData.certificates);
      }

      // Fetch user payments
      const pRes = await apiFetch('/user/payments.php');
      const pData = await pRes.json();
      if (pData.success) {
        setPayments(pData.payments);
      }
    } catch (err) {
      console.error('Failed to load user portal details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    navigate('/dashboard');
  };

  const handlePrint = (imagePath) => {
    const win = window.open('', '_blank');
    if (!win) {
      alert('Popup blocked! Please allow popups to print/save certificates.');
      return;
    }
    win.document.write(`
      <html>
        <head>
          <title>Print Certificate</title>
          <style>
            body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; background: #000; }
            img { max-width: 100%; max-height: 100%; object-fit: contain; }
            @media print {
              body { background: #fff; margin: 0; }
              img { width: 100%; height: auto; }
            }
          </style>
        </head>
        <body onload="window.focus(); window.print(); window.close();">
          <img src="${FILE_BASE}${imagePath}" />
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="dashboard-container">
      {/* Student Sidebar */}
      <div className="dashboard-sidebar">
        <div>
          <div 
            onClick={() => navigate('/')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px', cursor: 'pointer' }}
          >
            <Award size={32} style={{ color: 'var(--secondary)' }} />
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, lineHeight: 1 }} className="gradient-text">Intern Certify</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>STUDENT PORTAL</span>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '15px', marginBottom: '30px', background: 'rgba(255,255,255,0.02)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Signed In As</span>
            <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden' }}>
              {user ? user.name : 'Loading...'}
            </strong>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user ? user.email : ''}</span>
          </div>
        </div>

        <button 
          onClick={() => navigate('/')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-secondary)',
            width: '100%',
            textAlign: 'left',
            fontSize: '0.95rem',
            fontWeight: 600,
            border: '1px solid transparent',
            background: 'none',
            marginBottom: '10px',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
        >
          <BookOpen size={18} /> Explore Courses
        </button>

        <button 
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            borderRadius: 'var(--radius-sm)',
            color: '#f87171',
            width: '100%',
            textAlign: 'left',
            fontSize: '0.95rem',
            fontWeight: 600,
            border: '1px solid transparent',
            transition: 'all 0.2s',
            background: 'none'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
        >
          <LogOut size={18} /> Sign Out
        </button>
      </div>

      {/* Main Panel */}
      <main className="dashboard-main">
        <header style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }} className="gradient-text">My Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Access your certificates and track your purchased courses and internships.</p>
        </header>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '15px', borderBottom: '1px solid var(--border-color)', marginBottom: '35px' }}>
          <button 
            onClick={() => setActiveTab('certificates')}
            style={{
              padding: '12px 20px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'certificates' ? '2px solid var(--primary)' : '2px solid transparent',
              color: activeTab === 'certificates' ? 'var(--text-primary)' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.95rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            My Certificates ({certs.length})
          </button>
          <button 
            onClick={() => setActiveTab('purchases')}
            style={{
              padding: '12px 20px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'purchases' ? '2px solid var(--primary)' : '2px solid transparent',
              color: activeTab === 'purchases' ? 'var(--text-primary)' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.95rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Courses & Payments ({payments.length})
          </button>
        </div>

        {loading ? (
          <div style={{ padding: '80px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <Loader2 size={36} className="animate-spin" style={{ margin: '0 auto 15px', color: 'var(--primary)', animation: 'spin 1s linear infinite' }} />
            <span>Retrieving your data...</span>
          </div>
        ) : activeTab === 'certificates' ? (
          certs.length === 0 ? (
            <div className="glass-panel flex-center" style={{ padding: '80px', flexDirection: 'column', gap: '15px' }}>
              <Award size={48} style={{ color: 'var(--text-muted)' }} />
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No certificates have been issued to you yet.</p>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Contact your administrator if you believe this is an error.</span>
            </div>
          ) : (
            <div className="card-grid">
              {certs.map((cert) => (
                <div key={cert.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  
                  {/* Micro Preview */}
                  <div style={{ position: 'relative', width: '100%', overflow: 'hidden', borderBottom: '1px solid var(--border-color)' }}>
                    <img 
                      src={`${FILE_BASE}${cert.image_path}`} 
                      alt={cert.course_name}
                      style={{ width: '100%', height: 'auto', display: 'block' }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: 'rgba(11, 15, 25, 0.85)',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <ShieldCheck size={14} style={{ color: '#10b981' }} /> Verified
                    </div>
                  </div>

                  {/* Details */}
                  <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div style={{ marginBottom: '20px' }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>
                        {cert.course_name}
                      </h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
                        <Calendar size={12} /> Issued on {new Date(cert.issue_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        Ref: {cert.certificate_id}
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button 
                        onClick={() => handlePrint(cert.image_path)}
                        className="form-input flex-center" 
                        style={{ flex: 1, gap: '6px', fontSize: '0.85rem', cursor: 'pointer', padding: '10px' }}
                      >
                        <Eye size={14} /> Print / PDF
                      </button>
                      
                      <a 
                        href={`${FILE_BASE}${cert.image_path}`} 
                        download={`certificate_${cert.certificate_id}.png`}
                        className="gradient-btn flex-center" 
                        style={{ 
                          flex: 1, 
                          gap: '6px', 
                          fontSize: '0.85rem', 
                          padding: '10px',
                          boxShadow: 'none',
                          borderRadius: 'var(--radius-sm)',
                          color: 'white'
                        }}
                      >
                        <Download size={14} /> Download
                      </a>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )
        ) : (
          /* Purchases & Payments Tab */
          payments.length === 0 ? (
            <div className="glass-panel flex-center" style={{ padding: '80px', flexDirection: 'column', gap: '15px' }}>
              <BookOpen size={48} style={{ color: 'var(--text-muted)' }} />
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>You haven't purchased any courses or internships yet.</p>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Go to the homepage to explore and buy.</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {payments.map((pay) => (
                <div key={pay.id} className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <span style={{ 
                        fontSize: '0.75rem', 
                        fontWeight: 700, 
                        textTransform: 'uppercase', 
                        padding: '3px 8px', 
                        borderRadius: '4px',
                        background: pay.item_type === 'course' ? 'rgba(99, 102, 241, 0.12)' : pay.item_type === 'internship' ? 'rgba(168, 85, 247, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                        color: pay.item_type === 'course' ? 'var(--primary)' : pay.item_type === 'internship' ? 'var(--secondary)' : '#10b981'
                      }}>
                        {pay.item_type}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Submitted {new Date(pay.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                    
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '10px' }}>{pay.item_name}</h3>
                    
                    <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <span>Price: <strong>{pay.price}</strong></span>
                      <span>UTR/Txn ID: <code style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace' }}>{pay.transaction_id}</code></span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    {/* Status Badge */}
                    {pay.status === 'pending' && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
                        <Clock size={14} /> Under Verification
                      </span>
                    )}
                    {pay.status === 'approved' && (
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
                          <CheckCircle2 size={14} /> Active / Approved
                        </span>
                        
                        {(pay.item_type === 'course' || pay.item_type === 'internship') && (
                          <button 
                            onClick={() => setSelectedCourseInfo(pay)}
                            className="gradient-btn"
                            style={{ padding: '6px 14px', fontSize: '0.8rem', border: 'none', cursor: 'pointer', color: 'white' }}
                          >
                            Access
                          </button>
                        )}
                      </div>
                    )}
                    {pay.status === 'rejected' && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(239, 68, 68, 0.12)', color: '#ef4444', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
                        <X size={14} /> Declined / Contact Support
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </main>

      {/* Access Grant Modal */}
      {selectedCourseInfo && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '440px',
            padding: '30px',
            background: '#ffffff',
            borderRadius: '16px',
            position: 'relative',
            textAlign: 'center',
            color: 'var(--text-primary)'
          }}>
            <button 
              onClick={() => setSelectedCourseInfo(null)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: '#f1f5f9',
                color: '#64748b',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>

            <div className="flex-center" style={{ width: '64px', height: '64px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', borderRadius: '50%', margin: '0 auto 20px' }}>
              <Play size={32} fill="var(--primary)" />
            </div>

            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '8px' }}>Access Unlocked!</h3>
            <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '15px' }}>{selectedCourseInfo.item_name}</p>
            {selectedCourseInfo.telegram_link ? (
              <div style={{ background: 'rgba(99, 102, 241, 0.05)', border: '1px solid rgba(99, 102, 241, 0.15)', padding: '20px', borderRadius: '10px', marginBottom: '25px', textAlign: 'center' }}>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: 1.5 }}>
                  Please join your dedicated batch Telegram channel to get access to classes, assignments, and support:
                </p>
                <a 
                  href={selectedCourseInfo.telegram_link}
                  target="_blank"
                  rel="noreferrer"
                  className="gradient-btn hover-lift"
                  style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '8px', 
                    width: '100%', 
                    padding: '12px', 
                    background: '#229ED9', 
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 600,
                    textDecoration: 'none',
                    fontSize: '0.9rem',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  Join Telegram Channel
                </a>
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: '25px' }}>
                Your payment is approved! The training coordinators are processing your credentials. You will receive an onboarding email containing your syllabus and live lecture invites shortly.
              </p>
            )}

            <button 
              onClick={() => setSelectedCourseInfo(null)}
              className="gradient-btn"
              style={{ width: '100%', padding: '12px 0', border: 'none', cursor: 'pointer', color: 'white' }}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
