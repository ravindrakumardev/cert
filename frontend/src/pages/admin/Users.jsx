import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import { apiFetch } from '../../utils/api';
import { Users, Calendar, Phone, Mail, BookOpen, Loader2 } from 'lucide-react';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await apiFetch('/admin/users.php');
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <AdminSidebar />
      
      <main className="dashboard-main">
        <header style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }} className="gradient-text">Registered Students</h1>
          <p style={{ color: 'var(--text-secondary)' }}>View and manage student profiles and active details.</p>
        </header>

        {loading ? (
          <div style={{ padding: '80px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <Loader2 size={36} className="animate-spin" style={{ margin: '0 auto 15px', color: 'var(--primary)', animation: 'spin 1s linear infinite' }} />
            <span>Retrieving student list...</span>
          </div>
        ) : (
          <section className="glass-panel" style={{ padding: '30px', overflowX: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}>
              <Users size={20} style={{ color: 'var(--primary)' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Total Registered: {users.length}</h3>
            </div>

            {users.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                No registered users found.
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    <th style={{ padding: '12px 15px' }}>Name Details</th>
                    <th style={{ padding: '12px 15px' }}>Tech Course</th>
                    <th style={{ padding: '12px 15px' }}>Contact Details</th>
                    <th style={{ padding: '12px 15px' }}>Joined Date</th>
                    <th style={{ padding: '12px 15px', textAlign: 'right' }}>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.95rem' }}>
                      <td style={{ padding: '15px' }}>
                        <strong style={{ display: 'block', fontSize: '1rem' }}>{u.first_name ? `${u.first_name} ${u.middle_name || ''} ${u.last_name || ''}`.replace(/\s+/g, ' ') : u.name}</strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>User ID: #{u.id}</span>
                      </td>
                      <td style={{ padding: '15px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <BookOpen size={14} style={{ color: 'var(--secondary)' }} />
                          {u.tech_course || 'Not Enrolled'}
                        </span>
                      </td>
                      <td style={{ padding: '15px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                            <Mail size={12} style={{ color: 'var(--text-muted)' }} />
                            {u.email}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                            <Phone size={12} style={{ color: 'var(--text-muted)' }} />
                            {u.mobile_no || 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '15px', color: 'var(--text-secondary)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Calendar size={14} />
                          {new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </td>
                      <td style={{ padding: '15px', textAlign: 'right' }}>
                        <span style={{ 
                          fontSize: '0.75rem', 
                          fontWeight: 700, 
                          textTransform: 'uppercase', 
                          padding: '3px 8px', 
                          borderRadius: '4px',
                          background: u.role === 'admin' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(99, 102, 241, 0.12)',
                          color: u.role === 'admin' ? '#ef4444' : 'var(--primary)'
                        }}>
                          {u.role}
                        </span>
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
