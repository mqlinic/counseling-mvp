import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, loginWithGoogle } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = location.state?.from?.pathname || '/';

  const handleGoogleCallback = useCallback(async (response) => {
    setIsLoading(true);
    try {
      console.log('Google callback received:', response);
      const payload = JSON.parse(atob(response.credential.split('.')[1]));
      console.log('Google payload:', payload);
      
      const googleData = {
        googleId: payload.sub,
        email: payload.email,
        name: payload.name,
        imageUrl: payload.picture
      };
      
      console.log('Calling loginWithGoogle with:', googleData);
      const result = await loginWithGoogle(googleData);
      
      if (result.success) {
        // Counselor users should go to counselor portal
        const isCounselor = (result?.user?.role || payload?.role || '').toLowerCase() === 'counselor';
        const target = isCounselor ? '/counselorportal' : from;
        console.log('Google login successful, navigating to:', target);
        navigate(target, { replace: true });
      } else {
        setErrors({ 
          general: result.error || 'Google sign-in failed. Please try again.' 
        });
      }
    } catch (error) {
      console.error('Google sign-in error:', error);
      setErrors({ 
        general: 'Google sign-in failed. Please try again.' 
      });
    } finally {
      setIsLoading(false);
    }
  }, [loginWithGoogle, navigate, from]);

  // Initialize Google Sign-in when component mounts
  useEffect(() => {
    const initializeGoogle = () => {
      const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
      console.log('Google Client ID:', clientId);
      
      if (!clientId || clientId === 'your-google-client-id-here') {
        console.error('Google Client ID not configured. Please set REACT_APP_GOOGLE_CLIENT_ID in your .env file');
        setErrors({ 
          general: 'Google sign-in is not configured. Please contact support.' 
        });
        return;
      }

      // Load Google Identity Services if not already loaded
      if (!window.google) {
        console.log('Loading Google Identity Services...');
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
        
        script.onload = () => {
          console.log('Google Identity Services loaded');
          renderGoogleButton();
        };
        
        script.onerror = () => {
          console.error('Failed to load Google Identity Services');
          setErrors({ 
            general: 'Failed to load Google sign-in. Please check your internet connection.' 
          });
        };
      } else {
        console.log('Google Identity Services already loaded');
        renderGoogleButton();
      }
    };

    const renderGoogleButton = () => {
      if (!window.google) {
        console.error('Google Identity Services not available');
        return;
      }
      
      const buttonElement = document.getElementById('google-signin-button');
      if (!buttonElement) {
        console.error('Google sign-in button element not found');
        return;
      }

      try {
        console.log('Initializing Google Sign-in...');
        window.google.accounts.id.initialize({
          client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
          callback: handleGoogleCallback,
          auto_select: false,
          cancel_on_tap_outside: true
        });
        
        console.log('Rendering Google Sign-in button...');
        window.google.accounts.id.renderButton(buttonElement, {
          theme: 'outline',
          size: 'large',
          width: '100%',
          text: 'continue_with',
          shape: 'rectangular'
        });
        console.log('Google Sign-in button rendered successfully');
      } catch (error) {
        console.error('Error rendering Google Sign-in button:', error);
        setErrors({ 
          general: 'Failed to initialize Google sign-in. Please refresh the page.' 
        });
      }
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(initializeGoogle, 100);
    return () => clearTimeout(timer);
  }, [handleGoogleCallback]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = t('emailRequired');
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t('invalidEmail');
    }
    
    if (!formData.password) {
      newErrors.password = t('passwordRequired');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    setErrors({}); // Clear any previous errors
    
    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        const target = (result?.user?.role || '').toLowerCase() === 'counselor' ? '/counselorportal' : from;
        navigate(target, { replace: true });
      } else {
        setErrors({ 
          general: result.error || t('loginFailed')
        });
      }
    } catch (error) {
      setErrors({ 
        general: error.response?.data?.message || t('loginFailed') 
      });
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FAF9F6 0%, #F5F3F0 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 20px 40px rgba(44, 62, 80, 0.1)',
        border: '1px solid rgba(124, 152, 133, 0.2)',
        maxWidth: '500px',
        width: '100%',
        position: 'relative'
      }}>
        <div style={{
          textAlign: 'center',
          marginBottom: '30px'
        }}>
          <h1 style={{
            color: '#2C3E50',
            fontSize: '28px',
            fontWeight: '600',
            margin: '0 0 8px 0',
            fontFamily: 'Inter, sans-serif'
          }}>
            {t('welcomeBack')}
          </h1>
          <p style={{
            color: '#7C9885',
            fontSize: '16px',
            margin: '0',
            fontWeight: '400'
          }}>
            {t('signInToContinue')}
          </p>
        </div>

        {errors.general && (
          <div style={{
            background: 'rgba(231, 76, 60, 0.1)',
            border: '1px solid rgba(231, 76, 60, 0.3)',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '20px',
            color: '#E74C3C',
            fontSize: '14px',
            textAlign: 'center'
          }}>
            {errors.general}
          </div>
        )}

        {/* Google Sign-in Button */}
        <div 
          id="google-signin-button"
          style={{ 
            marginBottom: '20px',
            minHeight: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {isLoading && (
            <div style={{
              color: '#7C9885',
              fontSize: '14px',
              fontWeight: '500'
            }}>
              {t('signingIn')}...
            </div>
          )}
        </div>

        {/* Divider */}
        <div style={{
          textAlign: 'center',
          marginBottom: '20px',
          position: 'relative'
        }}>
          <div style={{
            height: '1px',
            background: 'rgba(124, 152, 133, 0.3)',
            width: '100%',
            position: 'absolute',
            top: '50%'
          }} />
          <span style={{
            background: 'rgba(255, 255, 255, 0.95)',
            padding: '0 16px',
            color: '#7C9885',
            fontSize: '14px',
            fontWeight: '500'
          }}>
            {t('or')}
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              color: '#2C3E50',
              fontSize: '14px',
              fontWeight: '500',
              marginBottom: '8px'
            }}>
              {t('email')}
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '14px 16px',
                border: `2px solid ${errors.email ? '#E74C3C' : '#E8E8E8'}`,
                borderRadius: '12px',
                fontSize: '16px',
                fontFamily: 'Inter, sans-serif',
                background: '#FFFFFF',
                color: '#2C3E50',
                transition: 'all 0.3s ease',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#7C9885';
                e.target.style.boxShadow = '0 0 0 3px rgba(124, 152, 133, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = errors.email ? '#E74C3C' : '#E8E8E8';
                e.target.style.boxShadow = 'none';
              }}
              placeholder={t('enterEmail')}
            />
            {errors.email && (
              <p style={{
                color: '#E74C3C',
                fontSize: '12px',
                margin: '6px 0 0 0'
              }}>
                {errors.email}
              </p>
            )}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              color: '#2C3E50',
              fontSize: '14px',
              fontWeight: '500',
              marginBottom: '8px'
            }}>
              {t('password')}
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '14px 16px',
                border: `2px solid ${errors.password ? '#E74C3C' : '#E8E8E8'}`,
                borderRadius: '12px',
                fontSize: '16px',
                fontFamily: 'Inter, sans-serif',
                background: '#FFFFFF',
                color: '#2C3E50',
                transition: 'all 0.3s ease',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#7C9885';
                e.target.style.boxShadow = '0 0 0 3px rgba(124, 152, 133, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = errors.password ? '#E74C3C' : '#E8E8E8';
                e.target.style.boxShadow = 'none';
              }}
              placeholder={t('enterPassword')}
            />
            {errors.password && (
              <p style={{
                color: '#E74C3C',
                fontSize: '12px',
                margin: '6px 0 0 0'
              }}>
                {errors.password}
              </p>
            )}
          </div>

          <div style={{ 
            textAlign: 'right', 
            marginBottom: '24px' 
          }}>
            <Link 
              to="/forgot-password"
              style={{
                color: '#7C9885',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'color 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#6B8A7A';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#7C9885';
              }}
            >
              Forgot your password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '16px',
              background: isLoading 
                ? 'linear-gradient(135deg, #A8B5A0 0%, #9BA896 100%)'
                : 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              fontFamily: 'Inter, sans-serif',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 12px rgba(124, 152, 133, 0.3)',
              marginBottom: '20px'
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.target.style.background = 'linear-gradient(135deg, #6B8A7A 0%, #9BA896 100%)';
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 16px rgba(124, 152, 133, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.target.style.background = 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(124, 152, 133, 0.3)';
              }
            }}
          >
            {isLoading ? t('signingIn') : t('signIn')}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          paddingTop: '20px',
          borderTop: '1px solid rgba(124, 152, 133, 0.2)'
        }}>
          <p style={{
            color: '#7C9885',
            fontSize: '14px',
            margin: '0 0 12px 0'
          }}>
            {t('dontHaveAccount')}
          </p>
          <Link 
            to="/register"
            style={{
              color: '#7C9885',
              textDecoration: 'none',
              fontSize: '16px',
              fontWeight: '600',
              transition: 'color 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.color = '#6B8A7A';
            }}
            onMouseLeave={(e) => {
              e.target.style.color = '#7C9885';
            }}
          >
            {t('createAccount')}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;