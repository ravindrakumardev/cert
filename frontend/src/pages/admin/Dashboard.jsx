import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import { apiFetch, FILE_BASE } from '../../utils/api';
import { Users, FileText, Image as ImageIcon, PlusCircle, ExternalLink, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({ users: 0, templates: 0, certificates: 0 });
  const [recentCerts, setRecentCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const uRes = await apiFetch('/admin/users.php');
      const uData = await uRes.json();
      
      const tRes = await apiFetch('/admin/templates.php');
      const tData = await tRes.json();

      const cRes = await apiFetch('/admin/certificates.php');
      const cData = await cRes.json();

      const usersCount = uData.success ? uData.users.length : 0;
      const templatesCount = tData.success ? tData.templates.length : 0;
      const certsList = cData.success ? cData.certificates : [];

      setStats({
        users: usersCount,
        templates: templatesCount,
        certificates: certsList.length
      });

      setRecentCerts(certsList.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <AdminSidebar />
      
      <main className="dashboard-main">
        <header style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }} className="gradient-text">Overview</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Welcome to your certificate distribution control center.</p>
          </div>
          <Link to="/admin/issue" className="gradient-btn">
            <PlusCircle size={18} /> Issue Certificate
          </Link>
        </header>

        {loading ? (
          <div style={{ padding: '80px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Loading dashboard data...
          </div>
        ) : (
          <>
            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
              <div className="glass-panel" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)', padding: '15px', borderRadius: '12px' }}>
                  <Users size={30} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', textTransform: 'uppercase' }}>Registered Users</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.users}</span>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ background: 'rgba(168, 85, 247, 0.15)', color: 'var(--secondary)', padding: '15px', borderRadius: '12px' }}>
                  <ImageIcon size={30} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', textTransform: 'uppercase' }}>Templates Built</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.templates}</span>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '15px', borderRadius: '12px' }}>
                  <FileText size={30} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', textTransform: 'uppercase' }}>Certificates Issued</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.certificates}</span>
                </div>
              </div>
            </section>

            <section className="glass-panel" style={{ padding: '30px', overflowX: 'auto' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px' }}>Recent Certificates</h3>
              
              {recentCerts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                  No certificates generated yet. Click "Issue Certificate" to begin.
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      <th style={{ padding: '12px 15px' }}>Student</th>
                      <th style={{ padding: '12px 15px' }}>Course</th>
                      <th style={{ padding: '12px 15px' }}>Date</th>
                      <th style={{ padding: '12px 15px' }}>Reference ID</th>
                      <th style={{ padding: '12px 15px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentCerts.map((cert) => (
                      <tr key={cert.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.95rem' }}>
                        <td style={{ padding: '15px' }}>
                          <strong style={{ display: 'block' }}>{cert.recipient_name}</strong>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{cert.user_email}</span>
                        </td>
                        <td style={{ padding: '15px' }}>{cert.course_name}</td>
                        <td style={{ padding: '15px', color: 'var(--text-secondary)' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Calendar size={14} />
                            {new Date(cert.issue_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </td>
                        <td style={{ padding: '15px' }}>
                          <code style={{ background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>
                            {cert.certificate_id}
                          </code>
                        </td>
                        <td style={{ padding: '15px', textAlign: 'right' }}>
                          <a 
                            href={`${FILE_BASE}${cert.image_path}`} 
                            target="_blank" 
                            rel="noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.875rem', fontWeight: 600 }}
                          >
                            View <ExternalLink size={14} />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
