import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div className="page-container flex-center" style={{ padding: '60px 20px' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '800px', padding: '40px' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '25px', fontWeight: 600 }}>
          <ArrowLeft size={16} /> Back to Home
        </Link>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '25px' }}>
          <Shield size={32} style={{ color: 'var(--primary)' }} />
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }} className="gradient-text">Privacy Policy</h1>
        </div>

        <div style={{ color: 'var(--text-secondary)', lineHeight: 1.7, display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '0.95rem' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Effective Date: June 3, 2026</p>
          
          <p>
            Welcome to <strong>Intern Certify</strong>. We value your trust and are committed to protecting your personal information. This Privacy Policy describes how we collect, store, and utilize your personal information when you register, log in, or verify credentials on our portal.
          </p>

          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginTop: '10px' }}>1. Information We Collect</h3>
          <p>
            We collect personal information that you provide to us directly during enrollment, registration, or certificate issuance, including:
          </p>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>Full Name (for certificate generation)</li>
            <li>Email Address (for account credentials and communications)</li>
            <li>Password (securely hashed database entries)</li>
            <li>Course records, progress, and performance data</li>
          </ul>

          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginTop: '10px' }}>2. How We Use Your Information</h3>
          <p>
            The collected information is used for providing core portal utilities:
          </p>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>Generating dynamic certificates using layout overlay coordinates.</li>
            <li>Allowing employers to verify certificate authenticity on our public lookup portal.</li>
            <li>Sending critical security notifications regarding logins or profile changes.</li>
          </ul>

          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginTop: '10px' }}>3. Data Retention & Sharing</h3>
          <p>
            We retain your certificate records permanently to ensure verification links remain active. We do not sell or lease student information to marketing brokers. Employer checks will query names, dates, and courses matching the certificate reference ID.
          </p>

          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginTop: '10px' }}>4. Security</h3>
          <p>
            All passwords are encrypted on our server using standard hashing methods. Connection layers use secure sockets (HTTPS) during transaction flows.
          </p>
        </div>
      </div>
    </div>
  );
}
