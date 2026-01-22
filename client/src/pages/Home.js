import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();

  return (
    <div style={{ minHeight: '100vh', background: '#FAF9F6' }}>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
        color: 'white',
        padding: '8rem 0',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Background Pattern */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          opacity: 0.3
        }} />
        
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <h1 style={{ 
            fontSize: '4rem', 
            marginBottom: '2rem', 
            fontWeight: '800',
            textShadow: '0 4px 20px rgba(0,0,0,0.1)',
            lineHeight: '1.1'
          }}>
            {t('heroTitle')}
          </h1>
          <p style={{ 
            fontSize: '1.5rem', 
            marginBottom: '3rem', 
            opacity: 0.95, 
            maxWidth: '700px', 
            margin: '0 auto 3rem',
            lineHeight: '1.6'
          }}>
            {t('heroSubtitle')}
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link 
              to={isAuthenticated ? "/dashboard" : "/register"} 
              className="btn btn-accent" 
              style={{ 
                fontSize: '1.2rem', 
                padding: '1.2rem 2.5rem',
                background: 'white',
                color: '#7C9885',
                border: 'none'
              }}
            >
              {isAuthenticated ? t('dashboard') : t('getStarted')}
            </Link>
            <Link to="/counselors" className="btn btn-outline" style={{ 
              fontSize: '1.2rem', 
              padding: '1.2rem 2.5rem',
              background: 'rgba(255,255,255,0.1)',
              color: 'white',
              border: '2px solid rgba(255,255,255,0.3)'
            }}>
              {t('learnMore')}
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section style={{ padding: '4rem 0', background: 'white' }}>
        <div className="container">
          <div className="grid grid-4" style={{ gap: '2rem' }}>
            <div className="text-center">
              <div style={{
                fontSize: '3rem',
                fontWeight: '700',
                color: '#7C9885',
                marginBottom: '0.5rem'
              }}>
                500+
              </div>
              <div style={{ color: '#64748b', fontWeight: '500' }}>
                Happy Clients
              </div>
            </div>
            <div className="text-center">
              <div style={{
                fontSize: '3rem',
                fontWeight: '700',
                color: '#A8B5A0',
                marginBottom: '0.5rem'
              }}>
                50+
              </div>
              <div style={{ color: '#64748b', fontWeight: '500' }}>
                Expert Counselors
              </div>
            </div>
            <div className="text-center">
              <div style={{
                fontSize: '3rem',
                fontWeight: '700',
                color: '#D5BCAD',
                marginBottom: '0.5rem'
              }}>
                24/7
              </div>
              <div style={{ color: '#64748b', fontWeight: '500' }}>
                Support Available
              </div>
            </div>
            <div className="text-center">
              <div style={{
                fontSize: '3rem',
                fontWeight: '700',
                color: '#7C9885',
                marginBottom: '0.5rem'
              }}>
                98%
              </div>
              <div style={{ color: '#64748b', fontWeight: '500' }}>
                Satisfaction Rate
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '6rem 0', background: '#F5F1ED' }}>
        <div className="container">
          <div className="text-center mb-6">
            <h2 style={{ 
              color: '#2C3E50', 
              fontSize: '3rem', 
              marginBottom: '1rem',
              fontWeight: '700'
            }}>
              {t('featuresTitle')}
            </h2>
            <p style={{ 
              color: '#64748b', 
              fontSize: '1.2rem',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Experience the difference with our comprehensive approach to mental wellness
            </p>
          </div>
          
          <div className="grid grid-4" style={{ gap: '2rem' }}>
            <div className="card text-center" style={{ 
              background: 'white',
              border: 'none',
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
            }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontSize: '2rem',
                color: 'white',
                boxShadow: '0 8px 25px rgba(124, 152, 133, 0.3)'
              }}>
                🎓
              </div>
              <h3 style={{ color: '#2C3E50', marginBottom: '1rem', fontSize: '1.5rem' }}>{t('feature1Title')}</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6' }}>{t('feature1Desc')}</p>
            </div>
            
            <div className="card text-center" style={{ 
              background: 'white',
              border: 'none',
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
            }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #A8B5A0 0%, #C4D1C0 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontSize: '2rem',
                color: 'white',
                boxShadow: '0 8px 25px rgba(168, 181, 160, 0.3)'
              }}>
                💻
              </div>
              <h3 style={{ color: '#2C3E50', marginBottom: '1rem', fontSize: '1.5rem' }}>{t('feature2Title')}</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6' }}>{t('feature2Desc')}</p>
            </div>
            
            <div className="card text-center" style={{ 
              background: 'white',
              border: 'none',
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
            }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #D5BCAD 0%, #E8C4B0 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontSize: '2rem',
                color: 'white',
                boxShadow: '0 8px 25px rgba(232, 180, 160, 0.3)'
              }}>
                📅
              </div>
              <h3 style={{ color: '#2C3E50', marginBottom: '1rem', fontSize: '1.5rem' }}>{t('feature3Title')}</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6' }}>{t('feature3Desc')}</p>
            </div>
            
            <div className="card text-center" style={{ 
              background: 'white',
              border: 'none',
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
            }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontSize: '2rem',
                color: 'white',
                boxShadow: '0 8px 25px rgba(124, 152, 133, 0.3)'
              }}>
                🔒
              </div>
              <h3 style={{ color: '#2C3E50', marginBottom: '1rem', fontSize: '1.5rem' }}>{t('feature4Title')}</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6' }}>{t('feature4Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section style={{ padding: '6rem 0', background: 'white' }}>
        <div className="container">
          <div className="text-center mb-6">
            <h2 style={{ 
              color: '#2C3E50', 
              fontSize: '3rem', 
              marginBottom: '1rem',
              fontWeight: '700'
            }}>
              {t('howItWorksTitle')}
            </h2>
            <p style={{ 
              color: '#64748b', 
              fontSize: '1.2rem',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Your journey to better mental health starts here
            </p>
          </div>
          
          <div className="grid grid-3" style={{ gap: '3rem' }}>
            <div className="text-center">
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 2rem',
                fontSize: '2rem',
                color: 'white',
                fontWeight: 'bold',
                boxShadow: '0 8px 25px rgba(124, 152, 133, 0.3)'
              }}>
                1
              </div>
              <h3 style={{ color: '#2C3E50', marginBottom: '1rem', fontSize: '1.5rem' }}>{t('step1')}</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6' }}>{t('step1Desc')}</p>
            </div>
            
            <div className="text-center">
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #A8B5A0 0%, #C4D1C0 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 2rem',
                fontSize: '2rem',
                color: 'white',
                fontWeight: 'bold',
                boxShadow: '0 8px 25px rgba(168, 181, 160, 0.3)'
              }}>
                2
              </div>
              <h3 style={{ color: '#2C3E50', marginBottom: '1rem', fontSize: '1.5rem' }}>{t('step2')}</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6' }}>{t('step2Desc')}</p>
            </div>
            
            <div className="text-center">
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #D5BCAD 0%, #E8C4B0 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 2rem',
                fontSize: '2rem',
                color: 'white',
                fontWeight: 'bold',
                boxShadow: '0 8px 25px rgba(232, 180, 160, 0.3)'
              }}>
                3
              </div>
              <h3 style={{ color: '#2C3E50', marginBottom: '1rem', fontSize: '1.5rem' }}>{t('step3')}</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6' }}>{t('step3Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section style={{ padding: '6rem 0', background: '#F5F1ED' }}>
        <div className="container">
          <div className="text-center mb-6">
            <h2 style={{ 
              color: '#2C3E50', 
              fontSize: '3rem', 
              marginBottom: '1rem',
              fontWeight: '700'
            }}>
              {t('testimonialsTitle')}
            </h2>
            <p style={{ 
              color: '#64748b', 
              fontSize: '1.2rem',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              {t('testimonialsSubtitle')}
            </p>
          </div>
          
          <div className="grid grid-3" style={{ gap: '2rem' }}>
            <div className="card" style={{ 
              background: 'white',
              border: 'none',
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
            }}>
              <div style={{ marginBottom: '1rem' }}>
                ⭐⭐⭐⭐⭐
              </div>
              <p style={{ 
                color: '#64748b', 
                lineHeight: '1.6',
                fontStyle: 'italic',
                marginBottom: '1.5rem'
              }}>
                {t('testimonial1')}
              </p>
              <div style={{ fontWeight: '600', color: '#2C3E50' }}>
                {t('testimonial1Author')}
              </div>
            </div>
            
            <div className="card" style={{ 
              background: 'white',
              border: 'none',
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
            }}>
              <div style={{ marginBottom: '1rem' }}>
                ⭐⭐⭐⭐⭐
              </div>
              <p style={{ 
                color: '#64748b', 
                lineHeight: '1.6',
                fontStyle: 'italic',
                marginBottom: '1.5rem'
              }}>
                {t('testimonial2')}
              </p>
              <div style={{ fontWeight: '600', color: '#2C3E50' }}>
                {t('testimonial2Author')}
              </div>
            </div>
            
            <div className="card" style={{ 
              background: 'white',
              border: 'none',
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
            }}>
              <div style={{ marginBottom: '1rem' }}>
                ⭐⭐⭐⭐⭐
              </div>
              <p style={{ 
                color: '#64748b', 
                lineHeight: '1.6',
                fontStyle: 'italic',
                marginBottom: '1.5rem'
              }}>
                {t('testimonial3')}
              </p>
              <div style={{ fontWeight: '600', color: '#2C3E50' }}>
                {t('testimonial3Author')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
        color: 'white',
        padding: '6rem 0',
        textAlign: 'center',
        position: 'relative'
      }}>
        <div className="container">
          <h2 style={{ 
            fontSize: '3rem', 
            marginBottom: '1.5rem', 
            fontWeight: '700',
            textShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            {t('ctaTitle')}
          </h2>
          <p style={{ 
            fontSize: '1.3rem', 
            marginBottom: '2.5rem', 
            opacity: 0.95, 
            maxWidth: '700px', 
            margin: '0 auto 2.5rem',
            lineHeight: '1.6'
          }}>
            {t('ctaSubtitle')}
          </p>
          <Link to="/register" className="btn btn-accent" style={{ 
            fontSize: '1.2rem', 
            padding: '1.2rem 2.5rem',
            background: 'white',
            color: '#7C9885',
            border: 'none'
          }}>
            {t('bookNow')}
          </Link>
        </div>
      </section>

      {/* Footer Section */}
      <footer style={{
        background: 'linear-gradient(135deg, #2C3E50 0%, #34495E 100%)',
        color: 'white',
        padding: '4rem 0 2rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Background Pattern */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.03"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          opacity: 0.5
        }} />
        
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="grid grid-3" style={{ gap: '3rem', marginBottom: '3rem' }}>
            {/* Company Info */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '1rem',
                  fontSize: '1.5rem'
                }}>
                  🌲
                </div>
                <h3 style={{ 
                  fontSize: '1.8rem', 
                  fontWeight: '700',
                  background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}>
                  MQlinic
                </h3>
              </div>
              <p style={{ 
                color: '#BDC3C7', 
                lineHeight: '1.6', 
                marginBottom: '1.5rem',
                fontSize: '1rem'
              }}>
                {t('footerDescription')}
              </p>
              <div style={{ marginBottom: '1rem' }}>
                <p style={{ color: '#95A5A6', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                  {t('emailUs')}:
                </p>
                <p style={{ color: '#7C9885', fontSize: '1rem' }}>
                  team@MQlinic.com
                </p>
              </div>
            </div>

            {/* What We Offer */}
            <div>
              <h4 style={{ 
                fontSize: '1.3rem', 
                fontWeight: '700', 
                marginBottom: '1.5rem',
                color: '#ECF0F1'
              }}>
                {t('whatWeOffer')}
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {[
                  'individualTherapy',
                  'couplesTherapy', 
                  'anxietyTherapy',
                  'depressionTherapy',
                  'stressManagement'
                ].map((service, index) => (
                  <li key={index} style={{ marginBottom: '0.8rem' }}>
                    <Link 
                      to="/counselors" 
                      style={{ 
                        color: '#BDC3C7', 
                        textDecoration: 'none',
                        fontSize: '0.95rem',
                        transition: 'color 0.3s ease'
                      }}
                      onMouseEnter={(e) => e.target.style.color = '#7C9885'}
                      onMouseLeave={(e) => e.target.style.color = '#BDC3C7'}
                    >
                      {t(service)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Links */}
            <div>
              <h4 style={{ 
                fontSize: '1.3rem', 
                fontWeight: '700', 
                marginBottom: '1.5rem',
                color: '#ECF0F1'
              }}>
                {t('quickLinks')}
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {[
                  'howItWorks',
                  'pricing',
                  'faq',
                  'contactUs'
                ].map((link, index) => (
                  <li key={index} style={{ marginBottom: '0.8rem' }}>
                    <Link 
                      to="/" 
                      style={{ 
                        color: '#BDC3C7', 
                        textDecoration: 'none',
                        fontSize: '0.95rem',
                        transition: 'color 0.3s ease'
                      }}
                      onMouseEnter={(e) => e.target.style.color = '#7C9885'}
                      onMouseLeave={(e) => e.target.style.color = '#BDC3C7'}
                    >
                      {t(link)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Security Badges */}
          <div style={{ 
            display: 'flex', 
            gap: '2rem', 
            justifyContent: 'center', 
            marginBottom: '2rem',
            flexWrap: 'wrap'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(124, 152, 133, 0.1)',
              padding: '0.8rem 1.5rem',
              borderRadius: '25px',
              border: '1px solid rgba(124, 152, 133, 0.2)'
            }}>
              <span style={{ marginRight: '0.8rem', fontSize: '1.2rem' }}>🔒</span>
              <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{t('secureSSL')}</span>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(124, 152, 133, 0.1)',
              padding: '0.8rem 1.5rem',
              borderRadius: '25px',
              border: '1px solid rgba(124, 152, 133, 0.2)'
            }}>
              <span style={{ marginRight: '0.8rem', fontSize: '1.2rem' }}>🏥</span>
              <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{t('hipaaCompliant')}</span>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(124, 152, 133, 0.1)',
              padding: '0.8rem 1.5rem',
              borderRadius: '25px',
              border: '1px solid rgba(124, 152, 133, 0.2)'
            }}>
              <span style={{ marginRight: '0.8rem', fontSize: '1.2rem' }}>🛡️</span>
              <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{t('dmcaProtected')}</span>
            </div>
          </div>

          {/* Social Media */}
          <div style={{ 
            textAlign: 'center', 
            marginBottom: '2rem' 
          }}>
            <p style={{ 
              color: '#95A5A6', 
              marginBottom: '1rem',
              fontSize: '1rem'
            }}>
              {t('followUs')}:
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              {['facebook', 'instagram', 'twitter', 'linkedin'].map((social, index) => (
                <div
                  key={index}
                  style={{
                    width: '45px',
                    height: '45px',
                    background: 'rgba(124, 152, 133, 0.1)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    border: '1px solid rgba(124, 152, 133, 0.2)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = '#7C9885';
                    e.target.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(124, 152, 133, 0.1)';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  <span style={{ fontSize: '1.2rem' }}>
                    {social === 'facebook' ? '📘' : 
                     social === 'instagram' ? '📷' : 
                     social === 'twitter' ? '🐦' : '💼'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Notice */}
          <div style={{
            textAlign: 'center',
            marginBottom: '2rem'
          }}>
            <p style={{ 
              color: '#95A5A6', 
              fontSize: '1.1rem',
              margin: 0,
              fontWeight: '500'
            }}>
              {t('emergencyNotice')}
            </p>
          </div>

          {/* Copyright */}
          <div style={{ 
            textAlign: 'center', 
            paddingTop: '2rem',
            borderTop: '1px solid rgba(124, 152, 133, 0.2)'
          }}>
            <p style={{ 
              color: '#95A5A6', 
              fontSize: '0.9rem',
              margin: 0
            }}>
              © 2024 MQlinic. {t('allRightsReserved')}. | {t('madeWith')} ❤️ {t('forMentalHealth')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home; 