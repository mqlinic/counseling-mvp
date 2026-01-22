import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { t } = useLanguage();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await axios.post('/api/auth/forgot-password', { email });
      setIsSubmitted(true);
    } catch (error) {
      console.error('Forgot password error:', error);
      if (error.response?.status === 400) {
        // User-friendly error for unregistered email
        setError(error.response.data.message);
      } else {
        setError(error.response?.data?.message || 'Failed to send reset email. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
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
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '4rem',
            marginBottom: '20px'
          }}>
            ✉️
          </div>
          
          <h1 style={{
            color: '#2C3E50',
            fontSize: '28px',
            fontWeight: '600',
            margin: '0 0 16px 0',
            fontFamily: 'Inter, sans-serif'
          }}>
            Check Your Email
          </h1>
          
          <p style={{
            color: '#7C9885',
            fontSize: '16px',
            margin: '0 0 30px 0',
            lineHeight: '1.6'
          }}>
            We've sent a password reset link to your email address. 
            Please check your email and follow the instructions to reset your password.
          </p>
          
          <div style={{
            background: 'rgba(124, 152, 133, 0.1)',
            padding: '20px',
            borderRadius: '12px',
            marginBottom: '30px'
          }}>
            <p style={{
              color: '#2C3E50',
              fontSize: '14px',
              margin: '0',
              lineHeight: '1.5'
            }}>
              <strong>Didn't receive the email?</strong><br/>
              Check your spam folder or try again in a few minutes.
            </p>
          </div>
          
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
          }}>
            <button
              onClick={() => {
                setIsSubmitted(false);
                setEmail('');
              }}
              style={{
                background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                color: 'white',
                border: 'none',
                padding: '14px 24px',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(124, 152, 133, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'linear-gradient(135deg, #6B8A7A 0%, #9BA896 100%)';
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 16px rgba(124, 152, 133, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(124, 152, 133, 0.3)';
              }}
            >
              Try Another Email
            </button>
            
            <Link 
              to="/login"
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
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
            Forgot Password?
          </h1>
          <p style={{
            color: '#7C9885',
            fontSize: '16px',
            margin: '0',
            fontWeight: '400'
          }}>
            Enter your email address and we'll send you a link to reset your password.
          </p>
        </div>

        {error && (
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
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              color: '#2C3E50',
              fontSize: '14px',
              fontWeight: '500',
              marginBottom: '8px'
            }}>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 16px',
                border: `2px solid ${error ? '#E74C3C' : '#E8E8E8'}`,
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
                e.target.style.borderColor = error ? '#E74C3C' : '#E8E8E8';
                e.target.style.boxShadow = 'none';
              }}
              placeholder="Enter your email address"
              disabled={isLoading}
            />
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
            {isLoading ? 'Sending...' : 'Send Reset Link'}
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
            Remember your password?
          </p>
          <Link 
            to="/login"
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
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
