import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, HelpCircle } from 'lucide-react';

export default function RefundPolicy() {
  return (
    <div className="page-container flex-center" style={{ padding: '60px 20px' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '800px', padding: '40px' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '25px', fontWeight: 600 }}>
          <ArrowLeft size={16} /> Back to Home
        </Link>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '25px' }}>
          <HelpCircle size={32} style={{ color: 'var(--primary)' }} />
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }} className="gradient-text">Refund Policy</h1>
        </div>

        <div style={{ color: 'var(--text-secondary)', lineHeight: 1.7, display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '0.95rem' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Effective Date: June 3, 2026</p>
          
          <p>
            Thank you for enrolling in our internship programs at <strong>Intern Certify</strong>. We strive to provide excellent training materials, templates, and verified digital credentials.
          </p>

          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginTop: '10px' }}>1. Refund Request Scope</h3>
          <p>
            Fees paid towards internship programs (e.g. ₹499.00 / ₹699.00) are generally non-refundable once student login profiles are created, course modules are unlocked, or templates/tools are downloaded.
          </p>

          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginTop: '10px' }}>2. Exceptional Circumstances</h3>
          <p>
            We review refund queries on a case-by-case basis under the following criteria:
          </p>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>Double transaction charges (if billed twice for the same course).</li>
            <li>Technical failure where the student cannot log in and the support team fails to resolve the issue within 7 business days.</li>
          </ul>

          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginTop: '10px' }}>3. How to Submit a Refund Claim</h3>
          <p>
            To lodge a query, email us at <strong style={{ color: 'var(--primary)' }}>contact@interncertify.com</strong> with your transaction receipt, registered email ID, and details about the error. Approved claims will be credited back via original payment methods within 5-7 working days.
          </p>
        </div>
      </div>
    </div>
  );
}
