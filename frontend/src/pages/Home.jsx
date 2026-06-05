import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, Star, Download, Play, Mail, MapPin, Phone, 
  ExternalLink, Award, X, MessageSquare, Search, Loader2, CheckCircle2, QrCode as QrIcon
} from 'lucide-react';
import { apiFetch, FILE_BASE, API_BASE } from '../utils/api';

const WaveDivider = ({ fill = '#faf2f2', rotate = false }) => (
  <div style={{
    width: '100%',
    lineHeight: 0,
    position: 'absolute',
    left: 0,
    bottom: rotate ? 'auto' : '-1px',
    top: rotate ? '-1px' : 'auto',
    transform: rotate ? 'rotate(180deg)' : 'none',
    zIndex: 5,
    pointerEvents: 'none'
  }}>
    <svg viewBox="0 0 1200 120" preserveAspectRatio="none" style={{
      width: '100%',
      height: '45px',
      display: 'block'
    }}>
      <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V0C26.9,8.75,55.05,17.18,83.55,23.88,157,41.25,233.06,64.9,321.39,56.44Z" fill={fill}></path>
    </svg>
  </div>
);

export default function Home({ user }) {
  const [activeVideoId, setActiveVideoId] = useState(null);
  const [searchId, setSearchId] = useState('');
  const navigate = useNavigate();
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [testimonialDirection, setTestimonialDirection] = useState(1);

  const [checkoutItem, setCheckoutItem] = useState(null);
  const [qrCodePath, setQrCodePath] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');

  useEffect(() => {
    if (user) {
      const pending = localStorage.getItem('pending_purchase');
      if (pending) {
        try {
          const item = JSON.parse(pending);
          setCheckoutItem(item);
        } catch (e) {
          console.error(e);
        }
        localStorage.removeItem('pending_purchase');
      }
    }
  }, [user]);

  useEffect(() => {
    if (checkoutItem) {
      fetchQrCode();
    }
  }, [checkoutItem]);

  const fetchQrCode = async () => {
    try {
      const res = await fetch(`${API_BASE}/settings.php`);
      const data = await res.json();
      if (data.success) {
        setQrCodePath(data.qr_code);
      }
    } catch (e) {
      console.error("Failed to load QR code:", e);
    }
  };

  const handleBuyClick = (item) => {
    if (!user) {
      localStorage.setItem('pending_purchase', JSON.stringify(item));
      navigate('/dashboard');
    } else {
      setCheckoutItem(item);
    }
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    if (!transactionId.trim()) {
      setModalError("Please enter Transaction ID / UTR.");
      return;
    }
    setModalLoading(true);
    setModalError('');
    setModalSuccess('');

    try {
      const res = await apiFetch('/user/payments.php', {
        method: 'POST',
        body: JSON.stringify({
          item_type: checkoutItem.type,
          item_name: checkoutItem.name,
          price: checkoutItem.price,
          transaction_id: transactionId.trim()
        })
      });
      const data = await res.json();
      if (data.success) {
        setModalSuccess(data.message || 'Payment submitted successfully!');
        setTransactionId('');
      } else {
        setModalError(data.message || 'Submission failed. The UTR might be already used.');
      }
    } catch (err) {
      setModalError('Failed to connect to the server. Please try again.');
    } finally {
      setModalLoading(false);
    }
  };
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-play');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchId.trim()) {
      navigate(`/verify?id=${encodeURIComponent(searchId.trim().toUpperCase())}`);
    }
  };

  const onlineCourses = [
    {
      title: 'Java Programming – Certification Course',
      price: '₹499.00',
      difficulty: 'Beginner',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/istockphoto-870344898-612x612-1.jpg',
      color: '#1950d1',
      link: 'https://rzp.io/l/java-internships-signup'
    },
    {
      title: 'WordPress Web Development Certification Course',
      price: '₹499.00',
      difficulty: 'Beginner',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/wordpress-581849__480-768x410.webp',
      color: '#f59e0b',
      link: 'https://rzp.io/l/internship-web-development'
    },
    {
      title: 'Website Development Advance Level',
      price: '₹699.00',
      difficulty: 'All Levels',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/souvik-banerjee-WPrNEM_6dg-unsplash-768x512.jpg',
      color: '#a855f7',
      link: 'https://rzp.io/l/internship-web-development'
    },
    {
      title: 'Digital Marketing Course',
      price: '₹499.00',
      difficulty: 'Beginner',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/digital-marketing-5816304_1920-768x512.jpg',
      color: '#10b981',
      link: 'https://rzp.io/l/digital-marketing-program-inte'
    }
  ];

  const internships = [
    {
      title: 'Java Programming',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/istockphoto-1131109259-170667a.jpg',
      link: 'https://rzp.io/l/java-internships-signup',
      color: '#1950d1'
    },
    {
      title: 'DevOps Internship',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/istockphoto-1351549172-170667a.jpg',
      link: 'https://rzp.io/l/devops-internship-Intern',
      color: '#a855f7'
    },
    {
      title: 'Digital Marketing',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/istockphoto-935427102-612x612-1.jpg',
      link: 'https://rzp.io/l/digital-marketing-program-inte',
      color: '#10b981'
    },
    {
      title: 'WordPress Web Development',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/istockphoto-1371339413-170667a.jpg',
      link: 'https://rzp.io/l/internship-web-development',
      color: '#f59e0b'
    },
    {
      title: 'Sales & Marketing',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/istockphoto-930650714-612x612-1.jpg',
      link: 'https://rzp.io/l/sales-marketing',
      color: '#ec4899'
    },
    {
      title: 'Python Programming',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/istockphoto-1197566248-170667a.jpg',
      link: 'https://rzp.io/l/python-programming-internships',
      color: '#06b6d4'
    }
  ];

  const resources = [
    {
      title: '3000+ Premium WordPress Plugins and Themes - Download',
      price: '₹199.00',
      oldPrice: '₹399.00',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/undefined_remove_the_website_m.png',
      desc: 'Get full access to over 3000+ premium WooCommerce modules, WordPress landing templates, and security systems.'
    },
    {
      title: 'Astra Premium – Starter Templates Plugin',
      price: '₹99.00',
      oldPrice: '₹199.00',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/undefined_Astra_Premium_-_Star-1.png',
      desc: 'Deploy pixel-perfect pre-built responsive business layouts with one click using the Astra Pro starter library.'
    },
    {
      title: 'Elementor Pro Version Plugin – Download',
      price: '₹99.00',
      oldPrice: '₹199.00',
      image: 'https://interncertify.com/wp-content/uploads/2023/03/undefined_Elementor_Pro_Plugin.png',
      desc: 'Access modern drag-and-drop web designs, custom headers, premium slides, and interactive popups.'
    }
  ];

  const videos = [
    { id: 'o-kwUXBnZXE', title: 'What is WordPress ? || What are the types of Websites ?', thumb: 'https://interncertify.com/wp-content/uploads/2023/03/20221205_232746_0000.png' },
    { id: 'faszdEPycvI', title: 'Best Way To Learn DEVOPS || Introduction', thumb: 'https://interncertify.com/wp-content/uploads/2023/03/20230214_113303_0000-1.png' },
    { id: 'lSG7Lnk4U1I', title: 'How To Create A Personal Portfolio Website || Part-1', thumb: 'https://interncertify.com/wp-content/uploads/2023/03/20221123_002923_0000.png' },
    { id: 'MLvQQlDDn7w', title: 'Introduction to Digital Marketing', thumb: 'https://interncertify.com/wp-content/uploads/2023/03/20230221_120910_0000.png' },
    { id: 'VpfyW-2RnR4', title: 'How to install WordPress locally on your laptop', thumb: 'https://interncertify.com/wp-content/uploads/2023/03/20221206_225239_0000.png' },
    { id: 'n0naAUn--eo', title: 'Resume Building And Job Guidance Tips', thumb: 'https://interncertify.com/wp-content/uploads/2023/03/jpg_20230316_222415_0000-1-scaled.jpg' },
    { id: 'OBo0Q4uymys', title: 'How To Build Shopping Website | Part - 1', thumb: 'https://interncertify.com/wp-content/uploads/2023/03/20221130_230358_0000.png' },
    { id: 'Qj-I_LEElB4', title: 'How To Create Subdomain And Install WordPress', thumb: 'https://interncertify.com/wp-content/uploads/2023/03/20221130_235908_0000.png' }
  ];

  const testimonials = [
    { name: 'Priya', role: 'College Student', text: '"I gained newfound confidence from engaging instructors and a challenging curriculum that exceeded my expectations"' },
    { name: 'Kishore', role: 'Graduate', text: '"The program provided challenging curriculum and supportive instructors, highly recommended for career advancement."' },
    { name: 'Rahman', role: 'Job Holder', text: '"The online platform was user-friendly and flexible, with engaging instructors, leaving me confident to apply newly acquired skills to my career."' },
    { name: 'Pavan', role: 'College Student', text: '"I appreciated the opportunity to learn at my own pace with a well-organized program, engaging instructors, and challenging curriculum."' },
    { name: 'Rajesh', role: 'Pursuing Student', text: '"The program\'s relevant curriculum, knowledgeable instructors, and certification opened up new career opportunities, highly recommended."' },
    { name: 'Ahmad', role: 'Graduate', text: '"I received personalized attention and tailored guidance from instructors, leaving me confident and excited about future career prospects."' }
  ];

  return (
    <div className="page-container" style={{ background: '#ffffff', minHeight: '100vh', position: 'relative', overflowX: 'hidden' }}>
      
      {/* Drifting Background Blobs */}
      <div className="bg-blob float-1" style={{ top: '8%', left: '-5%', width: '380px', height: '380px', background: 'rgba(25, 80, 209, 0.05)' }}></div>
      <div className="bg-blob float-2" style={{ top: '25%', right: '-8%', width: '420px', height: '420px', background: 'rgba(255, 79, 64, 0.035)' }}></div>
      <div className="bg-blob float-1" style={{ bottom: '20%', left: '-10%', width: '480px', height: '480px', background: 'rgba(168, 85, 247, 0.04)' }}></div>
      
      {/* Navigation Menu */}
      <nav className="glass-panel" style={{ 
        position: 'sticky', 
        top: 0, 
        zIndex: 100, 
        width: '100%', 
        padding: '12px 30px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        borderRadius: 0,
        background: 'rgba(255, 255, 255, 0.95)',
        borderBottom: '1px solid #eaeaea',
        boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
        backdropFilter: 'blur(12px)'
      }}>
        <div className="flex-center" style={{ gap: '10px' }}>
          <Link to="/">
            <img 
              src="https://interncertify.com/wp-content/uploads/2024/06/Intern_20240620_191737_0000-scaled-e1719046637339.jpg" 
              alt="Intern Certify Logo" 
              style={{ height: '42px', width: 'auto', display: 'block', borderRadius: '4px' }} 
            />
          </Link>
        </div>
        
        {/* Menu Links & Search Bar Clone */}
        <div style={{ display: 'flex', gap: '25px', alignItems: 'center', zIndex: 10 }}>
          <a href="#home" style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.9rem' }}>Home</a>
          <a href="#online-courses" style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' }}>Online Courses</a>
          <a href="#internships" style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' }}>Internships</a>
          <a href="#resources" style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' }}>Resources</a>
          
          {/* Header Search form mapped to verification */}
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '30px', padding: '4px 14px', border: '1px solid #e2e8f0' }}>
            <input 
              type="text" 
              placeholder="Verify Certificate ID..." 
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.8rem', width: '150px', color: 'var(--text-primary)' }}
            />
            <button type="submit" style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
              <Search size={14} />
            </button>
          </form>

          <Link to="/dashboard" style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.9rem', background: 'rgba(25, 80, 209, 0.06)', padding: '6px 14px', borderRadius: '20px' }}>
            {user ? (user.role === 'admin' ? 'Admin Panel' : 'Dashboard') : 'Account'}
          </Link>
        </div>
      </nav>

      {/* Hero Section Container */}
      <section style={{
        position: 'relative',
        width: '100%',
        backgroundImage: 'url("https://interncertify.com/wp-content/uploads/2023/03/bg-08-free-img.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
        padding: 0,
        overflow: 'hidden'
      }}>
        {/* Brand Blue Gradient Overlay */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(135deg, rgba(10, 8, 59, 0.93) 0%, rgba(25, 80, 209, 0.78) 100%)',
          zIndex: 1
        }} />

        <header id="home" style={{ 
          position: 'relative', 
          padding: '120px 20px 145px', 
          maxWidth: '1200px', 
          margin: '0 auto', 
          display: 'grid', 
          gridTemplateColumns: '1.1fr 0.9fr', 
          gap: '50px', 
          alignItems: 'center', 
          zIndex: 10 
        }}>
          <div>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              background: 'rgba(255, 255, 255, 0.12)', 
              padding: '6px 14px', 
              borderRadius: '30px', 
              color: '#ffffff', 
              fontSize: '0.85rem', 
              fontWeight: 600, 
              marginBottom: '20px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(4px)'
            }}>
              <ShieldCheck size={14} style={{ color: '#FBCD57' }} /> Quality Management System &bull; ISO 9001:2015
            </div>
            
            <h1 style={{ fontSize: '3.6rem', fontWeight: 800, lineHeight: 1.15, marginBottom: '20px', textAlign: 'left', color: '#FBCD57', fontFamily: 'var(--font-heading)' }}>
              Certification Courses
            </h1>
            <h2 style={{ fontSize: '2.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '20px', lineHeight: 1.3, textAlign: 'left', fontFamily: 'var(--font-heading)' }}>
              Learning is a journey, let us guide you to success
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '1.05rem', marginBottom: '25px', lineHeight: 1.6, textAlign: 'left' }}>
              Are you looking to take your career to the next level? Look no further than our certification courses. Our courses are designed to provide you with the skills and knowledge you need to succeed in your industry.
            </p>

            {/* Certificate Verification System Box */}
            <div className="glass-panel" style={{ 
              maxWidth: '520px', 
              margin: '0 0 30px', 
              padding: '24px', 
              border: '1px solid rgba(255, 255, 255, 0.15)', 
              borderRadius: 'var(--radius-md)', 
              background: 'rgba(255, 255, 255, 0.08)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.18)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)'
            }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '14px', color: '#ffffff', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={18} style={{ color: '#FBCD57' }} /> Certificate Verification System
              </h3>
              <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={16} style={{ position: 'absolute', left: '14px', top: '13px', color: 'rgba(255, 255, 255, 0.55)' }} />
                  <input 
                    type="text" 
                    className="form-input" 
                    style={{ 
                      paddingLeft: '40px', 
                      height: '42px', 
                      fontSize: '0.9rem', 
                      background: 'rgba(255, 255, 255, 0.1)', 
                      border: '1px solid rgba(255, 255, 255, 0.2)', 
                      color: '#ffffff',
                      borderRadius: 'var(--radius-sm)'
                    }}
                    placeholder="Enter Certificate Reference ID..." 
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    required 
                  />
                </div>
                <button type="submit" className="gradient-btn hover-wobble-skew" style={{ height: '42px', padding: '0 22px', fontSize: '0.9rem', background: '#ff4f40', color: '#ffffff', border: 'none', boxShadow: 'none' }}>
                  Verify
                </button>
              </form>
            </div>

            {/* Real Counter Stats */}
            <div style={{ display: 'flex', gap: '40px', marginTop: '10px', textAlign: 'left' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '2.4rem', fontWeight: 800, color: '#FBCD57' }}>391,000+</strong>
                <span style={{ fontSize: '0.9rem', color: '#cbd5e1', fontWeight: 500 }}>Certified Students</span>
              </div>
              <span style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.15)', height: '50px' }}></span>
              <div>
                <strong style={{ display: 'block', fontSize: '2.4rem', fontWeight: 800, color: '#ffffff' }}>62,000+</strong>
                <span style={{ fontSize: '0.9rem', color: '#cbd5e1', fontWeight: 500 }}>Students Placed</span>
              </div>
            </div>
          </div>

          {/* Hero Vector Graphic */}
          <div className="flex-center" style={{ position: 'relative' }}>
            <div style={{
              position: 'absolute',
              width: '320px',
              height: '320px',
              background: 'var(--primary-glow)',
              borderRadius: '50%',
              filter: 'blur(50px)',
              zIndex: 1
            }}></div>
            
            <div className="hover-lift" style={{
              width: '100%',
              background: '#ffffff',
              border: '2px solid rgba(0,0,0,0.04)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.05)',
              padding: '30px',
              position: 'relative',
              zIndex: 2,
              overflow: 'hidden'
            }}>
              <svg viewBox="0 0 500 400" width="100%" height="auto" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="500" height="400" rx="20" fill="#f8fafc"/>
                <circle cx="250" cy="180" r="100" fill="url(#hero-grad)" opacity="0.1"/>
                
                {/* Certificate layout mockup */}
                <rect x="50" y="80" width="400" height="240" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4"/>
                <rect x="60" y="90" width="380" height="220" rx="6" fill="#ffffff" stroke="#1950d1" strokeWidth="1" strokeDasharray="6 4"/>
                
                <path d="M220 120H280" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round"/>
                <path d="M150 160H350" stroke="#f1f5f9" strokeWidth="20" strokeLinecap="round"/>
                <path d="M180 200H320" stroke="#1950d1" strokeWidth="6" strokeLinecap="round"/>
                <path d="M130 240H370" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round"/>
                <path d="M160 260H340" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round"/>
                
                {/* Badge */}
                <circle cx="250" cy="290" r="22" fill="#ff4f40"/>
                <circle cx="250" cy="290" r="18" fill="none" stroke="#ffffff" strokeWidth="2"/>
                <path d="M242 300L250 285L258 300L250 295Z" fill="#ffffff"/>
                
                <defs>
                  <linearGradient id="hero-grad" x1="150" y1="80" x2="350" y2="280" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#1950d1"/>
                    <stop offset="1" stopColor="#ff4f40"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </header>
        <WaveDivider fill="#fcfdfe" />
      </section>

      {/* Online Courses Section */}
      <section id="online-courses" style={{ position: 'relative', padding: '90px 20px 100px', background: '#fcfdfe', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '50px' }} className="animate-on-scroll fade-in-up">
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Certification Courses</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginTop: '8px', color: 'var(--text-primary)' }}>
              Online Courses
            </h2>
            <div style={{ width: '60px', height: '4px', background: 'var(--secondary)', margin: '15px auto 0', borderRadius: '2px' }}></div>
          </div>

          <div className="card-grid animate-on-scroll fade-in-up" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '30px' }}>
            {onlineCourses.map((course, idx) => (
              <div 
                key={idx} 
                className="glass-panel hover-lift" 
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  overflow: 'hidden', 
                  background: '#ffffff',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 8px 25px rgba(0,0,0,0.015)'
                }}
              >
                <div style={{ width: '100%', height: '170px', overflow: 'hidden', position: 'relative' }}>
                  <img src={course.image} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span style={{ position: 'absolute', top: '12px', left: '12px', background: 'rgba(255,255,255,0.9)', color: 'var(--text-primary)', fontSize: '0.75rem', fontWeight: 600, padding: '3px 8px', borderRadius: '4px' }}>
                    {course.difficulty}
                  </span>
                </div>
                <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.4, marginBottom: '15px', color: 'var(--text-primary)' }}>
                    {course.title}
                  </h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '15px' }}>
                    <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>{course.price}</span>
                    <button 
                      onClick={() => handleBuyClick({ type: 'course', name: course.title, price: course.price })}
                      className="gradient-btn hover-wobble-skew" 
                      style={{ 
                        padding: '8px 16px', 
                        fontSize: '0.8rem', 
                        borderRadius: '4px',
                        background: course.color,
                        boxShadow: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'white'
                      }}
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <WaveDivider fill="#ffffff" />
      </section>

      {/* Offered Internships Section */}
      <section id="internships" style={{ position: 'relative', padding: '90px 20px', background: '#ffffff', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '50px' }} className="animate-on-scroll fade-in-up">
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Internship Certifications</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginTop: '8px', color: 'var(--text-primary)' }}>
              Offered Internships
            </h2>
            <div style={{ width: '60px', height: '4px', background: 'var(--primary)', margin: '15px auto 0', borderRadius: '2px' }}></div>
          </div>

          <div className="card-grid animate-on-scroll fade-in-up" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '30px' }}>
            {internships.map((intern, idx) => (
              <div 
                key={idx} 
                className="glass-panel hover-lift" 
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  overflow: 'hidden', 
                  background: '#ffffff',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 8px 25px rgba(0,0,0,0.015)'
                }}
              >
                <div style={{ width: '100%', height: '220px', overflow: 'hidden' }}>
                  <img src={intern.image} alt={intern.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: '25px', display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'center' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {intern.title}
                  </h3>
                  <button 
                    onClick={() => handleBuyClick({ type: 'internship', name: intern.title + " Internship", price: '₹599.00' })}
                    className="gradient-btn hover-wobble-skew" 
                    style={{ 
                      width: '100%', 
                      padding: '12px', 
                      fontSize: '0.9rem',
                      background: `linear-gradient(135deg, ${intern.color} 0%, var(--secondary) 100%)`,
                      boxShadow: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'white'
                    }}
                  >
                    Register Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Digital Resources Section */}
      <section id="resources" style={{ position: 'relative', padding: '90px 20px 100px', background: '#fcfdfe', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '50px' }} className="animate-on-scroll fade-in-up">
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Resources</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginTop: '8px', color: 'var(--text-primary)' }}>
              Digital Resources
            </h2>
            <div style={{ width: '60px', height: '4px', background: 'var(--secondary)', margin: '15px auto 0', borderRadius: '2px' }}></div>
          </div>

          <div className="card-grid animate-on-scroll fade-in-up" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '30px' }}>
            {resources.map((res, idx) => (
              <div 
                key={idx} 
                className="glass-panel hover-lift" 
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  overflow: 'hidden', 
                  background: '#ffffff',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 8px 25px rgba(0,0,0,0.015)'
                }}
              >
                <div style={{ width: '100%', height: '220px', overflow: 'hidden' }}>
                  <img src={res.image} alt={res.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px', lineHeight: 1.3 }}>
                      {res.title}
                    </h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '20px' }}>
                      {res.desc}
                    </p>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '15px' }}>
                    <div>
                      <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '0.85rem', marginRight: '6px' }}>{res.oldPrice}</span>
                      <strong style={{ fontSize: '1.2rem', color: 'var(--primary)' }}>{res.price}</strong>
                    </div>
                    <button 
                      onClick={() => handleBuyClick({ type: 'resource', name: res.title, price: res.price })}
                      className="gradient-btn hover-wobble-skew" 
                      style={{ 
                        padding: '10px 18px', 
                        fontSize: '0.85rem',
                        boxShadow: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Download size={14} /> Download
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <WaveDivider fill="#ffffff" />
      </section>

      {/* Professional Certification CTA */}
      <section className="animate-on-scroll fade-in-up" style={{ position: 'relative', padding: '90px 20px', background: '#ffffff', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Global Accreditation</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginTop: '8px', color: 'var(--text-primary)', marginBottom: '20px' }}>
              Professional Certification From Us : <br />Get Yours Now 👇
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '30px' }}>
              Enhance your CV with verifiable ISO 9001:2015 credentials. All our internships and courses adhere strictly to national skills enhancement frameworks.
            </p>
            <div style={{ display: 'flex', gap: '15px' }}>
              <Link to="/student-registration" className="gradient-btn hover-wobble-skew" style={{ padding: '14px 28px' }}>
                Join Student Portal
              </Link>
              <Link to="/verify" className="form-input flex-center hover-wobble-skew" style={{ width: 'auto', padding: '14px 28px', border: '1px solid var(--border-color)', fontWeight: 600 }}>
                Verify Credentials
              </Link>
            </div>
          </div>

          <div className="flex-center">
            <img 
              src="https://interncertify.com/wp-content/uploads/2025/11/Untitled-design-51-1024x724.png" 
              alt="Professional Certification Mockup" 
              style={{ width: '100%', height: 'auto', borderRadius: '8px', boxShadow: '0 15px 35px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }} 
            />
          </div>
        </div>
      </section>

      {/* Recorded Classes Section */}
      <section id="sessions" style={{ position: 'relative', padding: '90px 20px 100px', background: '#fcfdfe', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '50px' }} className="animate-on-scroll fade-in-up">
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Sessions Overview</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginTop: '8px', color: 'var(--text-primary)' }}>
              Recorded Classes
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '10px' }}>Have a look at our sessions to preview our training methodologies.</p>
            <div style={{ width: '60px', height: '4px', background: 'var(--secondary)', margin: '15px auto 0', borderRadius: '2px' }}></div>
          </div>

          <div className="card-grid animate-on-scroll fade-in-up" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '25px' }}>
            {videos.map((vid) => (
              <div 
                key={vid.id} 
                className="glass-panel hover-lift" 
                style={{ 
                  overflow: 'hidden', 
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  cursor: 'pointer' 
                }}
                onClick={() => setActiveVideoId(vid.id)}
              >
                <div style={{ position: 'relative', background: '#0b0f19', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={vid.thumb} alt={vid.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                  <div style={{ 
                    position: 'absolute', 
                    width: '50px', 
                    height: '50px', 
                    background: '#ff4f40', 
                    borderRadius: '50%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    boxShadow: '0 4px 15px rgba(255, 79, 64, 0.4)',
                    color: 'white' 
                  }}>
                    <Play size={22} fill="white" />
                  </div>
                </div>
                <div style={{ padding: '15px 20px' }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4, height: '40px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {vid.title}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </div>
        <WaveDivider fill="#ffffff" />
      </section>

      {/* Testimonials Section */}
      <section style={{ position: 'relative', padding: '90px 20px', background: '#ffffff', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '50px' }} className="animate-on-scroll fade-in-up">
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Feedback</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginTop: '8px', color: 'var(--text-primary)' }}>
              Student Testimonials
            </h2>
            <div style={{ width: '60px', height: '4px', background: 'var(--primary)', margin: '15px auto 0', borderRadius: '2px' }}></div>
          </div>

          <div className="card-grid animate-on-scroll fade-in-up" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '30px' }}>
            {testimonials.map((test, idx) => (
              <div 
                key={idx} 
                className="glass-panel hover-lift" 
                style={{ 
                  padding: '30px', 
                  background: '#ffffff', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: 'var(--radius-md)', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'space-between',
                  gap: '20px',
                  boxShadow: '0 8px 25px rgba(0,0,0,0.01)'
                }}
              >
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontStyle: 'italic', lineHeight: 1.6 }}>
                  {test.text}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '40px', height: '40px', background: 'var(--primary-glow)', color: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                    {test.name.charAt(0)}
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>{test.name}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{test.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#241f3a', color: '#eaeaea', padding: '70px 50px 30px', borderTop: '1px solid rgba(0,0,0,0.1)', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr 1fr', gap: '40px', textAlign: 'left', marginBottom: '50px' }}>
          
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <img 
                src="https://interncertify.com/wp-content/uploads/2024/06/Intern_20240620_191737_0000-scaled-e1719046637339.jpg" 
                alt="Intern Certify Logo" 
                style={{ height: '40px', width: 'auto', display: 'block', borderRadius: '4px', filter: 'brightness(0.95)' }} 
              />
            </div>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.6, color: '#d4d4d4' }}>
              AICTE Approved Internships & ISO 9001:2015 Certified Quality Management. Empowering student careers with verified digital credentials.
            </p>
          </div>

          <div>
            <h4 style={{ color: 'white', marginBottom: '20px', fontSize: '1rem', fontWeight: 700 }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem' }}>
              <a href="#home" style={{ color: '#d4d4d4' }}>Home</a>
              <a href="#online-courses" style={{ color: '#d4d4d4' }}>Online Courses</a>
              <a href="#internships" style={{ color: '#d4d4d4' }}>Internships</a>
              <a href="#resources" style={{ color: '#d4d4d4' }}>Resources</a>
              <Link to="/dashboard" style={{ color: '#d4d4d4' }}>Account</Link>
            </div>
          </div>

          <div>
            <h4 style={{ color: 'white', marginBottom: '20px', fontSize: '1rem', fontWeight: 700 }}>Legal Policies</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem' }}>
              <Link to="/privacy-policy" style={{ color: '#d4d4d4' }}>Privacy Policy</Link>
              <Link to="/terms-conditions" style={{ color: '#d4d4d4' }}>Terms & Conditions</Link>
              <Link to="/refund-policy" style={{ color: '#d4d4d4' }}>Refund Policy</Link>
              <Link to="/verify" style={{ color: '#d4d4d4' }}>Verify Certificate</Link>
              <Link to="/student-registration" style={{ color: '#d4d4d4' }}>Student Registration</Link>
            </div>
          </div>

          <div>
            <h4 style={{ color: 'white', marginBottom: '20px', fontSize: '1rem', fontWeight: 700 }}>Get In Touch</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem', color: '#d4d4d4' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={16} style={{ color: 'var(--secondary)' }} />
                <span>Message: 9494727239</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={16} style={{ color: 'var(--secondary)' }} />
                <span>Email: contact@interncertify.com</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={16} style={{ color: 'var(--secondary)' }} />
                <span>Address: MIG 11, Tadepalligudem, A.P</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px', marginTop: '5px' }}>
                AICTE Approved Internships<br />ISO Certified Company
              </div>
            </div>
          </div>

        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '20px', textAlign: 'center', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
          <p>Copyright © {new Date().getFullYear()} Intern Certify | Powered by The Website Makers</p>
        </div>
      </footer>

      {/* Video Lightbox Modal */}
      {activeVideoId && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(15, 23, 42, 0.9)',
          zIndex: 999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <div style={{
            background: '#000000',
            width: '100%',
            maxWidth: '850px',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
            position: 'relative'
          }}>
            <button 
              onClick={() => setActiveVideoId(null)}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: 'rgba(255,255,255,0.2)',
                color: 'white',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 10
              }}
            >
              <X size={18} />
            </button>
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
              <iframe
                title="Class Session Video"
                src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1`}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%'
                }}
              ></iframe>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Floating Chat Widget */}
      <div style={{
        position: 'fixed',
        bottom: '30px',
        right: '30px',
        zIndex: 90,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '10px'
      }}>
        {/* Chat Tooltip Bubble */}
        <div style={{
          background: '#000000',
          color: '#ffffff',
          padding: '10px 18px',
          borderRadius: '20px',
          fontSize: '0.85rem',
          fontWeight: 600,
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
          whiteSpace: 'nowrap',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <MessageSquare size={14} style={{ color: '#25D366' }} />
          <span>Need Internship Certificate?</span>
          <div style={{
            position: 'absolute',
            bottom: '-6px',
            right: '20px',
            width: '12px',
            height: '12px',
            background: '#000000',
            transform: 'rotate(45deg)'
          }}></div>
        </div>

        {/* WhatsApp Icon Button */}
        <a 
          href="https://wa.me/919494727239?text=Hi,%20I%20need%20Internship%20Certificate%20!!" 
          target="_blank" 
          rel="noreferrer"
          style={{
            background: '#25D366',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(37, 211, 102, 0.4)',
            transition: 'transform 0.2s',
            color: 'white'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
        >
          {/* Custom WhatsApp Icon Path for crisp display */}
          <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12.012 2c-5.506 0-9.988 4.482-9.988 9.988 0 1.761.459 3.472 1.332 4.982L2 22l5.163-1.355c1.455.795 3.09 1.215 4.849 1.215 5.506 0 9.988-4.482 9.988-9.988S17.518 2 12.012 2zm0 18.293c-1.579 0-3.127-.424-4.485-1.229l-.322-.192-3.323.872.887-3.239-.211-.336c-.886-1.41-1.353-3.04-1.353-4.717 0-4.836 3.935-8.771 8.771-8.771 4.836 0 8.771 3.935 8.771 8.771 0 4.836-3.935 8.771-8.771 8.771zm4.816-6.618c-.264-.132-1.562-.77-1.804-.858-.242-.088-.418-.132-.594.132-.176.264-.682.858-.836 1.034-.154.176-.308.198-.572.066-1.092-.547-1.884-1.025-2.613-2.278-.19-.326-.067-.534.066-.666.12-.12.264-.308.396-.462.132-.154.176-.264.264-.44.088-.176.044-.33-.022-.462-.066-.132-.594-1.43-.814-1.958-.214-.517-.45-.446-.616-.454-.158-.008-.338-.01-.518-.01-.18 0-.473.068-.72.339-.247.271-.944.922-.944 2.25 0 1.328.966 2.61 1.1 2.778.134.168 1.9 2.9 4.6 4.075.642.279 1.144.446 1.536.57.645.205 1.23.176 1.692.107.515-.077 1.562-.638 1.782-1.254.22-.616.22-1.144.154-1.254-.066-.11-.242-.198-.506-.33z"/>
          </svg>
        </a>
      </div>

      {/* Checkout/Purchase QR Modal */}
      {checkoutItem && (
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
            maxWidth: '460px',
            padding: '30px',
            background: '#ffffff',
            borderRadius: '16px',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)',
            position: 'relative',
            textAlign: 'center',
            color: 'var(--text-primary)'
          }}>
            <button 
              onClick={() => {
                setCheckoutItem(null);
                setModalSuccess('');
                setModalError('');
                setTransactionId('');
              }}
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
                cursor: 'pointer',
                zIndex: 10
              }}
            >
              <X size={16} />
            </button>

            {modalSuccess ? (
              <div style={{ padding: '20px 10px' }}>
                <div className="flex-center" style={{ width: '64px', height: '64px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: '50%', margin: '0 auto 20px' }}>
                  <CheckCircle2 size={36} />
                </div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '10px' }}>Order Submitted!</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '25px' }}>
                  {modalSuccess}
                </p>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button 
                    onClick={() => {
                      setCheckoutItem(null);
                      setModalSuccess('');
                    }}
                    className="form-input"
                    style={{ flex: 1, padding: '12px', cursor: 'pointer', fontWeight: 600 }}
                  >
                    Close
                  </button>
                  <button 
                    onClick={() => {
                      setCheckoutItem(null);
                      setModalSuccess('');
                      navigate('/dashboard');
                    }}
                    className="gradient-btn"
                    style={{ flex: 1, padding: '12px', border: 'none', cursor: 'pointer', color: 'white' }}
                  >
                    Go to Dashboard
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Checkout</span>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '6px 0 15px' }}>{checkoutItem.name}</h3>
                
                <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Amount to Pay:</span>
                  <strong style={{ fontSize: '1.3rem', color: 'var(--text-primary)', fontWeight: 800 }}>{checkoutItem.price}</strong>
                </div>

                <div style={{ marginBottom: '25px' }}>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '15px', lineHeight: 1.5 }}>
                    Scan the QR code below using GPay, PhonePe, Paytm, or any UPI App to pay.
                  </p>
                  
                  <div style={{ 
                    width: '180px', 
                    height: '180px', 
                    background: '#ffffff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '12px', 
                    margin: '0 auto 15px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    position: 'relative'
                  }}>
                    {qrCodePath ? (
                      <img 
                        src={`${FILE_BASE}${qrCodePath}`} 
                        alt="Payment QR Code" 
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    ) : (
                      <div className="flex-center" style={{ flexDirection: 'column', gap: '8px', color: 'var(--text-muted)' }}>
                        <QrIcon size={32} />
                        <span style={{ fontSize: '0.75rem' }}>No QR Code Set</span>
                      </div>
                    )}
                  </div>
                </div>

                {modalError && (
                  <div style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.15)', color: '#ef4444', padding: '10px 14px', borderRadius: '6px', marginBottom: '15px', fontSize: '0.8rem', textAlign: 'left' }}>
                    {modalError}
                  </div>
                )}

                <form onSubmit={handleConfirmPayment}>
                  <div className="form-group" style={{ textAlign: 'left', marginBottom: '20px' }}>
                    <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Enter Transaction ID / UTR</label>
                    <input 
                      type="text"
                      className="form-input"
                      placeholder="Enter the 12-digit transaction ID"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      required
                      style={{ fontSize: '0.9rem' }}
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="gradient-btn" 
                    style={{ width: '100%', padding: '12px 0', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'white' }}
                    disabled={modalLoading}
                  >
                    {modalLoading ? (
                      <Loader2 size={18} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                    ) : (
                      "Confirm Payment"
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
