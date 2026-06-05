import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';

export default function TermsConditions() {
  return (
    <div className="page-container flex-center" style={{ padding: '60px 20px' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '800px', padding: '40px' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '25px', fontWeight: 600 }}>
          <ArrowLeft size={16} /> Back to Home
        </Link>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '25px' }}>
          <FileText size={32} style={{ color: 'var(--primary)' }} />
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }} className="gradient-text">Terms & Conditions</h1>
        </div>

        <div style={{ color: 'var(--text-secondary)', lineHeight: 1.7, display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '0.95rem' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Effective Date: June 3, 2026</p>
          
          <p>
            By accessing or using the <strong>Intern Certify</strong> website, registration dashboards, and verification networks, you agree to comply with and be bound by the following Terms and Conditions. Please review them carefully.
          </p>
          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginTop: '10px' }}>1. Account Registration & Validity</h3>
          <p>
            You must provide accurate, complete, and current info during enrollment. Falsifying name entries on certificates or attempting to circumvent layout overlays constitutes a violation of these terms and will result in permanent suspension of credentials.
          </p>

          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginTop: '10px' }}>2. Use of Services & Download Policies</h3>
          <p>
            Students are granted non-exclusive rights to view, download, and print issued certificates for career placement purposes. Modifying certificate output graphics, template backgrounds, or spoofing verification IDs is strictly prohibited and nullifies certificate authenticity.
          </p>

          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginTop: '10px' }}>3. Public Verification Network</h3>
          <p>
            Employers and institutions query student records utilizing unique Reference IDs generated dynamically by our database. By accepting certificates, students consent to the public display of their name, course title, and completion date when their ID is queried.
          </p>

          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginTop: '10px' }}>4. Associated Networks</h3>
          <p>
            Intern Certify is affiliated with <strong>The Website Makers</strong>. Digital resources, templates, and courses provided through our system are governed under the copyright rules of respective publishers.
          </p>
        </div>
      </div>
    </div>
  );
}
