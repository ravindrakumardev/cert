import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Image, FileBadge, LogOut, Award, Users, CreditCard } from 'lucide-react';
import { setAuthToken } from '../utils/api';

export default function AdminSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    setAuthToken(null);
    navigate('/dashboard');
  };

  const navLinkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: 'var(--radius-sm)',
    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
    background: isActive ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
    border: isActive ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent',
    fontWeight: isActive ? 600 : 500,
  });

  return (
    <div className="dashboard-sidebar">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
          <Award size={32} style={{ color: 'var(--primary)' }} />
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, lineHeight: 1 }} className="gradient-text">Intern Certify</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>ADMIN PORTAL</span>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <NavLink to="/admin" end style={navLinkStyle}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>

          <NavLink to="/admin/templates" style={navLinkStyle}>
            <Image size={18} /> Templates
          </NavLink>

          <NavLink to="/admin/issue" style={navLinkStyle}>
            <FileBadge size={18} /> Issue Certificate
          </NavLink>

          <NavLink to="/admin/users" style={navLinkStyle}>
            <Users size={18} /> Users
          </NavLink>

          <NavLink to="/admin/payments" style={navLinkStyle}>
            <CreditCard size={18} /> Payments & QR
          </NavLink>
        </nav>
      </div>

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
  );
}
