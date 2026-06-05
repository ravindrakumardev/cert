import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import { apiFetch, FILE_BASE } from '../../utils/api';
import { CreditCard, Upload, Check, X, Clock, Calendar, CheckCircle2, QrCode, Loader2 } from 'lucide-react';

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [qrPath, setQrPath] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' }); // success/error

  useEffect(() => {
    fetchPayments();
    fetchSettings();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await apiFetch('/admin/payments.php');
      const data = await res.json();
      if (data.success) {
        setPayments(data.payments);
      }
    } catch (err) {
      console.error('Failed to fetch payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await apiFetch('/admin/settings.php');
      const data = await res.json();
      if (data.success) {
        setQrPath(data.qr_code);
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleQrUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      showMsg('Please select a QR code file first.', 'error');
      return;
    }

    setUploading(true);
    setMsg({ text: '', type: '' });
    const formData = new FormData();
    formData.append('qr_code', selectedFile);

    try {
      const res = await apiFetch('/admin/settings.php', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setQrPath(data.qr_code);
        setSelectedFile(null);
        showMsg('QR Code uploaded and updated successfully!', 'success');
      } else {
        showMsg(data.message || 'Failed to upload QR Code.', 'error');
      }
    } catch (err) {
      showMsg('Network error occurred during upload.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateStatus = async (paymentId, status) => {
    let telegramLink = '';
    if (status === 'approved') {
      telegramLink = window.prompt("Enter Telegram Channel Link for this user (optional):", "");
      if (telegramLink === null) return; // cancelled
    } else {
      if (!window.confirm(`Are you sure you want to mark this transaction as ${status}?`)) {
        return;
      }
    }

    try {
      const res = await apiFetch('/admin/payments.php', {
        method: 'POST',
        body: JSON.stringify({ payment_id: paymentId, status, telegram_link: telegramLink }),
      });
      const data = await res.json();
      if (data.success) {
        showMsg(`Transaction successfully ${status}!`, 'success');
        // Update local state
        setPayments(prev => prev.map(p => p.id === paymentId ? { ...p, status, telegram_link: telegramLink } : p));
      } else {
        showMsg(data.message || 'Failed to update payment status.', 'error');
      }
    } catch (err) {
      showMsg('Connection error. Status could not be updated.', 'error');
    }
  };

  const showMsg = (text, type) => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 5000);
  };

  return (
    <div className="dashboard-container">
      <AdminSidebar />
      
      <main className="dashboard-main">
        <header style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }} className="gradient-text">Payments & QR Code</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Configure payment checkout settings and verify student deposits.</p>
        </header>

        {msg.text && (
          <div style={{
            background: msg.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: msg.type === 'success' ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)',
            color: msg.type === 'success' ? '#34d399' : '#f87171',
            padding: '12px 20px',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '30px',
            fontSize: '0.9rem',
            textAlign: 'left'
          }}>
            {msg.text}
          </div>
        )}

        {/* QR Code Upload Section */}
        <section className="glass-panel" style={{ padding: '30px', marginBottom: '40px', display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '40px', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <QrCode size={20} style={{ color: 'var(--primary)' }} /> Payment UPI QR Code
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px', lineHeight: 1.5 }}>
              Upload your business UPI QR code image (GPay, PhonePe, Paytm, or generic BHIM UPI QR). 
              Students will scan this image on checkout to transfer the course and certificate fees.
            </p>
            
            <form onSubmit={handleQrUpload} style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange}
                  id="qr-file-input"
                  style={{ display: 'none' }}
                />
                <label 
                  htmlFor="qr-file-input"
                  className="form-input flex-center"
                  style={{ 
                    cursor: 'pointer', 
                    padding: '12px', 
                    border: '1px dashed var(--border-color)', 
                    background: 'rgba(255,255,255,0.02)',
                    fontSize: '0.9rem',
                    gap: '8px'
                  }}
                >
                  <Upload size={16} /> 
                  {selectedFile ? selectedFile.name : 'Choose New QR Image...'}
                </label>
              </div>

              <button 
                type="submit" 
                className="gradient-btn"
                style={{ height: '45px', padding: '0 25px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: 'white' }}
                disabled={uploading}
              >
                {uploading ? <Loader2 size={16} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} /> : 'Upload QR'}
              </button>
            </form>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>ACTIVE QR PREVIEW</span>
            <div style={{ 
              width: '180px', 
              height: '180px', 
              border: '1px solid var(--border-color)', 
              borderRadius: '12px', 
              background: '#ffffff', 
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {qrPath ? (
                <img 
                  src={`${FILE_BASE}${qrPath}`} 
                  alt="Current UPI QR Code" 
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '10px' }}>
                  No active QR code
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Payment list Section */}
        {loading ? (
          <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <Loader2 size={36} className="animate-spin" style={{ margin: '0 auto 15px', color: 'var(--primary)', animation: 'spin 1s linear infinite' }} />
            <span>Loading payment transactions...</span>
          </div>
        ) : (
          <section className="glass-panel" style={{ padding: '30px', overflowX: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}>
              <CreditCard size={20} style={{ color: 'var(--secondary)' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Deposit Confirmations ({payments.length})</h3>
            </div>

            {payments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                No payment confirmations submitted yet.
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    <th style={{ padding: '12px 15px' }}>Student</th>
                    <th style={{ padding: '12px 15px' }}>Item Name</th>
                    <th style={{ padding: '12px 15px' }}>Transaction ID (UTR)</th>
                    <th style={{ padding: '12px 15px' }}>Amount & Date</th>
                    <th style={{ padding: '12px 15px' }}>Status</th>
                    <th style={{ padding: '12px 15px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.95rem' }}>
                      <td style={{ padding: '15px' }}>
                        <strong style={{ display: 'block' }}>{p.user_name}</strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>{p.user_email}</span>
                        {p.user_mobile && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Phone: {p.user_mobile}</span>}
                      </td>
                      <td style={{ padding: '15px' }}>
                        <span style={{ 
                          fontSize: '0.7rem', 
                          fontWeight: 700, 
                          textTransform: 'uppercase', 
                          padding: '2px 6px', 
                          borderRadius: '4px',
                          background: 'rgba(255,255,255,0.05)',
                          marginRight: '6px'
                        }}>
                          {p.item_type}
                        </span>
                        {p.item_name}
                        {p.telegram_link && (
                          <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--primary)', marginTop: '4px' }}>
                            Telegram: <a href={p.telegram_link} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>Join Link</a>
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '15px' }}>
                        <code style={{ background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 600, fontFamily: 'monospace' }}>
                          {p.transaction_id}
                        </code>
                      </td>
                      <td style={{ padding: '15px' }}>
                        <strong style={{ display: 'block', color: 'var(--text-primary)' }}>{p.price}</strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                          <Calendar size={12} />
                          {new Date(p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </td>
                      <td style={{ padding: '15px' }}>
                        {p.status === 'pending' && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
                            <Clock size={12} /> Pending
                          </span>
                        )}
                        {p.status === 'approved' && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
                            <CheckCircle2 size={12} /> Approved
                          </span>
                        )}
                        {p.status === 'rejected' && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(239, 68, 68, 0.12)', color: '#ef4444', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
                            <X size={12} /> Rejected
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '15px', textAlign: 'right' }}>
                        {p.status === 'pending' ? (
                          <div style={{ display: 'inline-flex', gap: '8px' }}>
                            <button 
                              onClick={() => handleUpdateStatus(p.id, 'approved')}
                              className="flex-center"
                              style={{ 
                                padding: '6px 12px', 
                                fontSize: '0.8rem', 
                                background: 'rgba(16, 185, 129, 0.15)', 
                                border: '1px solid rgba(16, 185, 129, 0.25)', 
                                color: '#10b981', 
                                borderRadius: '4px',
                                cursor: 'pointer',
                                gap: '4px',
                                fontWeight: 600
                              }}
                            >
                              <Check size={12} /> Approve
                            </button>
                            <button 
                              onClick={() => handleUpdateStatus(p.id, 'rejected')}
                              className="flex-center"
                              style={{ 
                                padding: '6px 12px', 
                                fontSize: '0.8rem', 
                                background: 'rgba(239, 68, 68, 0.15)', 
                                border: '1px solid rgba(239, 68, 68, 0.25)', 
                                color: '#ef4444', 
                                borderRadius: '4px',
                                cursor: 'pointer',
                                gap: '4px',
                                fontWeight: 600
                              }}
                            >
                              <X size={12} /> Reject
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Verified</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
