import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import { apiFetch, FILE_BASE } from '../../utils/api';
import { Award, CheckCircle, FileBadge, Loader2 } from 'lucide-react';

export default function IssueCertificate() {
  const [users, setUsers] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [courseName, setCourseName] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [loadingData, setLoadingData] = useState(true);
  const [issuing, setIssuing] = useState(false);
  const [successCert, setSuccessCert] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoadingData(true);
    setError('');
    try {
      const uRes = await apiFetch('/admin/users.php');
      const uData = await uRes.json();
      
      const tRes = await apiFetch('/admin/templates.php');
      const tData = await tRes.json();

      if (uData.success && tData.success) {
        // Only allow issuing to users who are NOT admins
        const students = uData.users.filter(u => u.role !== 'admin');
        setUsers(students);
        setTemplates(tData.templates);
      } else {
        setError('Failed to fetch users or templates.');
      }
    } catch (err) {
      setError('Connection error. Verify backend availability.');
    } finally {
      setLoadingData(false);
    }
  };

  const handleUserChange = (userId) => {
    setSelectedUserId(userId);
    const matched = users.find(u => u.id === parseInt(userId));
    if (matched) {
      setRecipientName(matched.name);
    } else {
      setRecipientName('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUserId || !selectedTemplateId || !recipientName.trim() || !courseName.trim()) {
      alert('Please fill out all fields.');
      return;
    }

    setIssuing(true);
    setSuccessCert(null);
    setError('');

    try {
      const res = await apiFetch('/admin/certificates.php', {
        method: 'POST',
        body: JSON.stringify({
          user_id: selectedUserId,
          template_id: selectedTemplateId,
          recipient_name: recipientName,
          course_name: courseName,
          issue_date: issueDate
        })
      });
      const data = await res.json();

      if (data.success) {
        setSuccessCert(data.certificate);
        // Reset form
        setSelectedUserId('');
        setSelectedTemplateId('');
        setRecipientName('');
        setCourseName('');
      } else {
        setError(data.message || 'Failed to issue certificate.');
      }
    } catch (err) {
      setError('An error occurred during issuance.');
    } finally {
      setIssuing(false);
    }
  };

  return (
    <div className="dashboard-container">
      <AdminSidebar />

      <main className="dashboard-main">
        <header style={{ marginBottom: '35px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }} className="gradient-text">Issue Certificate</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Select a recipient and certificate design to issue credentials.</p>
        </header>

        {loadingData ? (
          <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Loading database details...
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: successCert ? '1fr 1fr' : '1fr', gap: '30px', alignItems: 'start' }}>
            
            {/* Issuance Form */}
            <div className="glass-panel" style={{ padding: '35px', maxWidth: '600px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileBadge style={{ color: 'var(--primary)' }} /> Credential Details
              </h3>

              {error && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', fontSize: '0.85rem' }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Recipient User</label>
                  <select 
                    className="form-input" 
                    value={selectedUserId} 
                    onChange={(e) => handleUserChange(e.target.value)}
                    required
                  >
                    <option value="">Select registered user...</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Template Design</label>
                  <select 
                    className="form-input" 
                    value={selectedTemplateId} 
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                    required
                  >
                    <option value="">Select background design...</option>
                    {templates.map(t => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Name on Certificate</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Recipient's Name (e.g. John Doe)"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Course / Award Title</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Master of Web Technologies"
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Issue Date</label>
                  <input 
                    type="date" 
                    className="form-input" 
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="gradient-btn" style={{ padding: '14px', marginTop: '10px' }} disabled={issuing}>
                  {issuing ? <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> : <>Generate & Verify Certificate</>}
                </button>

              </form>
            </div>

            {/* Success Preview */}
            {successCert && (
              <div className="glass-panel" style={{ padding: '30px', textAlign: 'center', borderColor: '#10b981', background: 'rgba(16, 185, 129, 0.02)', animation: 'fadeIn 0.4s' }}>
                <div style={{ color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '15px' }}>
                  <CheckCircle size={28} />
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Issued Successfully!</h3>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
                  Certificate ID: <strong style={{ color: 'var(--text-primary)' }}>{successCert.certificate_id}</strong>
                </p>

                <div style={{ border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden', marginBottom: '20px' }}>
                  <img 
                    src={`${FILE_BASE}${successCert.image_path}`} 
                    alt="Generated Certificate" 
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '15px' }}>
                  <a 
                    href={`${FILE_BASE}${successCert.image_path}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="gradient-btn" 
                    style={{ flex: 1, textDecoration: 'none' }}
                  >
                    Open Full Image
                  </a>
                  <button 
                    onClick={() => setSuccessCert(null)} 
                    className="form-input" 
                    style={{ flex: 1 }}
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            )}

          </div>
        )}
      </main>
    </div>
  );
}
