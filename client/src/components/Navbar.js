import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { currentLanguage, changeLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);

  // Debug authentication state
  console.log('Navbar - isAuthenticated:', isAuthenticated, 'user:', user, 'user type:', typeof user);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleLanguageDropdown = () => {
    setIsLanguageDropdownOpen(!isLanguageDropdownOpen);
  };

  const handleLanguageChange = (language) => {
    changeLanguage(language);
    setIsLanguageDropdownOpen(false);
  };

  const getLanguageDisplayName = (lang) => {
    switch (lang) {
      case 'en': return 'English';
      case 'zh_cn': return '简体中文';
      case 'zh_tw': return '繁體中文';
      default: return 'English';
    }
  };

  const getCurrentLanguageDisplay = () => {
    return getLanguageDisplayName(currentLanguage);
  };

  return (
    <nav style={{
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
      padding: '1.5rem 0',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      borderBottom: '1px solid rgba(124, 152, 133, 0.1)'
    }}>
      <div className="container">
        <div className="d-flex justify-between align-center">
          {/* Logo */}
          <Link to="/" style={{
            textDecoration: 'none',
            color: '#7C9885',
            fontSize: '2rem',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            MQlinic
          </Link>

          {/* Desktop Menu */}
          <div className="d-flex align-center" style={{ gap: '2.5rem' }}>
            <Link to="/" style={{ 
              textDecoration: 'none', 
              color: '#2C3E50',
              fontWeight: '500',
              transition: 'all 0.3s ease',
              padding: '0.5rem 1rem',
              borderRadius: '8px'
            }}
            onMouseEnter={(e) => {
              e.target.style.color = '#7C9885';
              e.target.style.background = 'rgba(124, 152, 133, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.target.style.color = '#2C3E50';
              e.target.style.background = 'transparent';
            }}>
              {t('home')}
            </Link>
            <Link to="/counselors" style={{ 
              textDecoration: 'none', 
              color: '#2C3E50',
              fontWeight: '500',
              transition: 'all 0.3s ease',
              padding: '0.5rem 1rem',
              borderRadius: '8px'
            }}
            onMouseEnter={(e) => {
              e.target.style.color = '#7C9885';
              e.target.style.background = 'rgba(124, 152, 133, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.target.style.color = '#2C3E50';
              e.target.style.background = 'transparent';
            }}>
              {t('counselors')}
            </Link>
            
            {isAuthenticated ? (
              <>
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={toggleMenu}
                    style={{
                      background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '0.75rem 1.5rem',
                      color: 'white',
                      borderRadius: '12px',
                      fontWeight: '600',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 15px rgba(124, 152, 133, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 8px 25px rgba(124, 152, 133, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 15px rgba(124, 152, 133, 0.3)';
                    }}
                  >
                    <svg 
                      width="20" 
                      height="20" 
                      viewBox="0 0 24 24" 
                      fill="currentColor"
                      style={{ marginRight: '0.5rem' }}
                    >
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                    </svg>
                    {user?.fullName || user?.preferredName || user?.email || 'User'} ▼
                  </button>
                  
                  {isMenuOpen && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      background: 'white',
                      boxShadow: '0 20px 60px rgba(0,0,0,0.12)',
                      borderRadius: '16px',
                      padding: '0.5rem 0',
                      minWidth: '200px',
                      zIndex: 1001,
                      border: '1px solid rgba(124, 152, 133, 0.1)',
                      marginTop: '0.5rem'
                    }}>
                      {user?.role === 'admin' ? (
                        <Link
                          to="/admin"
                          onClick={() => setIsMenuOpen(false)}
                          style={{
                            display: 'block',
                            width: '100%',
                            padding: '0.75rem 1.5rem',
                            background: 'none',
                            border: 'none',
                            textAlign: 'left',
                            cursor: 'pointer',
                            color: '#2C3E50',
                            fontWeight: '500',
                            transition: 'all 0.3s ease',
                            textDecoration: 'none',
                            borderRadius: '0'
                          }}
                          onMouseEnter={(e) => { e.target.style.background = 'rgba(124, 152, 133, 0.1)'; }}
                          onMouseLeave={(e) => { e.target.style.background = 'transparent'; }}
                        >
                          {t('adminDashboard') || 'Admin Dashboard'}
                        </Link>
                      ) : user?.role === 'counselor' ? (
                        <Link
                          to="/counselorportal"
                          onClick={() => setIsMenuOpen(false)}
                          style={{
                            display: 'block',
                            width: '100%',
                            padding: '0.75rem 1.5rem',
                            background: 'none',
                            border: 'none',
                            textAlign: 'left',
                            cursor: 'pointer',
                            color: '#2C3E50',
                            fontWeight: '500',
                            transition: 'all 0.3s ease',
                            textDecoration: 'none',
                            borderRadius: '0'
                          }}
                          onMouseEnter={(e) => { e.target.style.background = 'rgba(124, 152, 133, 0.1)'; }}
                          onMouseLeave={(e) => { e.target.style.background = 'transparent'; }}
                        >
                          {t('counselorPortal')}
                        </Link>
                      ) : (
                        <>
                        <Link
                        to="/dashboard"
                        onClick={() => setIsMenuOpen(false)}
                        style={{
                          display: 'block',
                          width: '100%',
                          padding: '0.75rem 1.5rem',
                          background: 'none',
                          border: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          color: '#2C3E50',
                          fontWeight: '500',
                          transition: 'all 0.3s ease',
                          textDecoration: 'none',
                          borderRadius: '0'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'rgba(124, 152, 133, 0.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent';
                        }}
                      >
                        {t('dashboard')}
                      </Link>
                      
                      <Link
                        to="/my-bookings"
                        onClick={() => setIsMenuOpen(false)}
                        style={{
                          display: 'block',
                          width: '100%',
                          padding: '0.75rem 1.5rem',
                          background: 'none',
                          border: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          color: '#2C3E50',
                          fontWeight: '500',
                          transition: 'all 0.3s ease',
                          textDecoration: 'none',
                          borderRadius: '0'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'rgba(124, 152, 133, 0.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent';
                        }}
                      >
                        {t('myBookings')}
                      </Link>
                      
                      <Link
                        to="/profile"
                        onClick={() => setIsMenuOpen(false)}
                        style={{
                          display: 'block',
                          width: '100%',
                          padding: '0.75rem 1.5rem',
                          background: 'none',
                          border: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          color: '#2C3E50',
                          fontWeight: '500',
                          transition: 'all 0.3s ease',
                          textDecoration: 'none',
                          borderRadius: '0'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'rgba(124, 152, 133, 0.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent';
                        }}
                      >
                        {t('profileSettings')}
                      </Link>
                      
                      <Link
                        to="/billing"
                        onClick={() => setIsMenuOpen(false)}
                        style={{
                          display: 'block',
                          width: '100%',
                          padding: '0.75rem 1.5rem',
                          background: 'none',
                          border: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          color: '#2C3E50',
                          fontWeight: '500',
                          transition: 'all 0.3s ease',
                          textDecoration: 'none',
                          borderRadius: '0'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'rgba(124, 152, 133, 0.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent';
                        }}
                      >
                        {t('billingReceipts')}
                      </Link>
                      </>
                      )}
                      
                      <div style={{
                        height: '1px',
                        background: 'rgba(124, 152, 133, 0.2)',
                        margin: '0.5rem 0'
                      }}></div>
                      
                      <button
                        onClick={handleLogout}
                        style={{
                          width: '100%',
                          padding: '0.75rem 1.5rem',
                          background: 'none',
                          border: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          color: '#E74C3C',
                          fontWeight: '600',
                          transition: 'all 0.3s ease',
                          borderRadius: '0'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'rgba(231, 76, 60, 0.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent';
                        }}
                      >
                        {t('logout')}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline" style={{
                  background: 'transparent',
                  color: '#7C9885',
                  border: '2px solid #7C9885',
                  marginRight: '1rem'
                }}>
                  {t('login')}
                </Link>
                <Link to="/register" className="btn btn-primary" style={{
                  background: 'linear-gradient(135deg,hsl(18, 29.70%, 71.00%) 0%, #F0C4B0 100%)',
                  color: 'white',
                  boxShadow: '0 4px 15px rgba(232, 180, 160, 0.3)'
                }}>
                  {t('signUp')}
                </Link>
              </>
            )}

            {/* Language Switcher */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={toggleLanguageDropdown}
                style={{
                  background: 'rgba(124, 152, 133, 0.1)',
                  border: '2px solid #7C9885',
                  borderRadius: '12px',
                  padding: '0.75rem 1.5rem',
                  cursor: 'pointer',
                  color: '#7C9885',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  transition: 'all 0.3s ease',
                  minWidth: '140px',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#7C9885';
                  e.target.style.color = 'white';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(124, 152, 133, 0.1)';
                  e.target.style.color = '#7C9885';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                {getCurrentLanguageDisplay()} ▼
              </button>
              
              {isLanguageDropdownOpen && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  background: 'white',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.12)',
                  borderRadius: '16px',
                  padding: '0.5rem 0',
                  minWidth: '160px',
                  zIndex: 1001,
                  border: '1px solid rgba(124, 152, 133, 0.1)',
                  marginTop: '0.5rem'
                }}>
                  <button
                    onClick={() => handleLanguageChange('en')}
                    style={{
                      width: '100%',
                      padding: '1rem 1.5rem',
                      background: currentLanguage === 'en' ? 'rgba(124, 152, 133, 0.1)' : 'transparent',
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: currentLanguage === 'en' ? '#7C9885' : '#2C3E50',
                      fontWeight: currentLanguage === 'en' ? '600' : '400',
                      transition: 'all 0.3s ease',
                      borderRadius: '0'
                    }}
                    onMouseEnter={(e) => {
                      if (currentLanguage !== 'en') {
                        e.target.style.background = 'rgba(124, 152, 133, 0.05)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentLanguage !== 'en') {
                        e.target.style.background = 'transparent';
                      }
                    }}
                  >
                    English
                  </button>
                  <button
                    onClick={() => handleLanguageChange('zh_cn')}
                    style={{
                      width: '100%',
                      padding: '1rem 1.5rem',
                      background: currentLanguage === 'zh_cn' ? 'rgba(124, 152, 133, 0.1)' : 'transparent',
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: currentLanguage === 'zh_cn' ? '#7C9885' : '#2C3E50',
                      fontWeight: currentLanguage === 'zh_cn' ? '600' : '400',
                      transition: 'all 0.3s ease',
                      borderRadius: '0'
                    }}
                    onMouseEnter={(e) => {
                      if (currentLanguage !== 'zh_cn') {
                        e.target.style.background = 'rgba(124, 152, 133, 0.05)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentLanguage !== 'zh_cn') {
                        e.target.style.background = 'transparent';
                      }
                    }}
                  >
                    简体中文
                  </button>
                  <button
                    onClick={() => handleLanguageChange('zh_tw')}
                    style={{
                      width: '100%',
                      padding: '1rem 1.5rem',
                      background: currentLanguage === 'zh_tw' ? 'rgba(124, 152, 133, 0.1)' : 'transparent',
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: currentLanguage === 'zh_tw' ? '#7C9885' : '#2C3E50',
                      fontWeight: currentLanguage === 'zh_tw' ? '600' : '400',
                      transition: 'all 0.3s ease',
                      borderRadius: '0'
                    }}
                    onMouseEnter={(e) => {
                      if (currentLanguage !== 'zh_tw') {
                        e.target.style.background = 'rgba(124, 152, 133, 0.05)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentLanguage !== 'zh_tw') {
                        e.target.style.background = 'transparent';
                      }
                    }}
                  >
                    繁體中文
                  </button>
                </div>
              )}
            </div>
            
            {/* User Status Indicator - removed as requested */}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0.5rem'
            }}
          >
            ☰
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div style={{
            display: 'none',
            paddingTop: '1rem',
            borderTop: '1px solid #e5e7eb',
            marginTop: '1rem'
          }}>
            <div className="d-flex flex-column" style={{ gap: '1rem' }}>
              <Link to="/" style={{ textDecoration: 'none', color: '#374151' }}>
                {t('home')}
              </Link>
              <Link to="/counselors" style={{ textDecoration: 'none', color: '#374151' }}>
                {t('counselors')}
              </Link>
              
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" style={{ textDecoration: 'none', color: '#374151' }}>
                    {t('dashboard')}
                  </Link>
                  <Link to="/my-bookings" style={{ textDecoration: 'none', color: '#374151' }}>
                    {t('myBookings')}
                  </Link>
                  <Link to="/profile" style={{ textDecoration: 'none', color: '#374151' }}>
                    {t('profileSettings')}
                  </Link>
                  <Link to="/billing" style={{ textDecoration: 'none', color: '#374151' }}>
                    {t('billingReceipts')}
                  </Link>
                  <button
                    onClick={handleLogout}
                    style={{
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: '#ef4444',
                      padding: 0
                    }}
                  >
                    {t('logout')}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-outline">
                    {t('login')}
                  </Link>
                  <Link to="/register" className="btn btn-primary">
                    {t('signUp')}
                  </Link>
                </>
              )}

              {/* Mobile Language Switcher */}
              <div style={{ marginTop: '1rem' }}>
                <div style={{ marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                  Language / 语言 / 語言
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <button
                    onClick={() => handleLanguageChange('en')}
                    style={{
                      padding: '0.5rem 1rem',
                      background: currentLanguage === 'en' ? '#6DD19C' : 'transparent',
                      border: `2px solid ${currentLanguage === 'en' ? '#6DD19C' : '#e5e7eb'}`,
                      borderRadius: '6px',
                      cursor: 'pointer',
                      color: currentLanguage === 'en' ? 'white' : '#374151',
                      fontWeight: currentLanguage === 'en' ? '600' : '400',
                      textAlign: 'left'
                    }}
                  >
                    English
                  </button>
                  <button
                    onClick={() => handleLanguageChange('zh_cn')}
                    style={{
                      padding: '0.5rem 1rem',
                      background: currentLanguage === 'zh_cn' ? '#6DD19C' : 'transparent',
                      border: `2px solid ${currentLanguage === 'zh_cn' ? '#6DD19C' : '#e5e7eb'}`,
                      borderRadius: '6px',
                      cursor: 'pointer',
                      color: currentLanguage === 'zh_cn' ? 'white' : '#374151',
                      fontWeight: currentLanguage === 'zh_cn' ? '600' : '400',
                      textAlign: 'left'
                    }}
                  >
                    简体中文
                  </button>
                  <button
                    onClick={() => handleLanguageChange('zh_tw')}
                    style={{
                      padding: '0.5rem 1rem',
                      background: currentLanguage === 'zh_tw' ? '#6DD19C' : 'transparent',
                      border: `2px solid ${currentLanguage === 'zh_tw' ? '#6DD19C' : '#e5e7eb'}`,
                      borderRadius: '6px',
                      cursor: 'pointer',
                      color: currentLanguage === 'zh_tw' ? 'white' : '#374151',
                      fontWeight: currentLanguage === 'zh_tw' ? '600' : '400',
                      textAlign: 'left'
                    }}
                  >
                    繁體中文
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar; 