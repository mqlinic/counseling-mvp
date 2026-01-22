import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const token = searchParams.get('token');

  useEffect(() => {
    validateToken();
  }, [token]);

  const validateToken = async () => {
    if (!token) {
      setTokenValid(false);
      setIsValidating(false);
      return;
    }

    try {
      const response = await axios.get(`/api/auth/validate-reset-token/${token}`);
      setTokenValid(response.data.valid);
    } catch (error) {
      console.error('Token validation error:', error);
      setTokenValid(false);
    } finally {
      setIsValidating(false);
    }
  };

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
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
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
    setErrors({});
    
    try {
      await axios.post('/api/auth/reset-password', {
        token,
        password: formData.password
      });
      setIsSuccess(true);
    } catch (error) {
      console.error('Reset password error:', error);
      setErrors({ 
        general: error.response?.data?.message || 'Failed to reset password. Please try again.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isValidating) {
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
          <div style={{ color: '#7C9885', fontSize: '16px' }}>
            Validating reset link...
          </div>
        </div>
      </div>
    );
  }

  if (!tokenValid) {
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
            ⚠️
          </div>
          
          <h1 style={{
            color: '#E74C3C',
            fontSize: '28px',
            fontWeight: '600',
            margin: '0 0 16px 0',
            fontFamily: 'Inter, sans-serif'
          }}>
            Invalid Reset Link
          </h1>
          
          <p style={{
            color: '#7C9885',
            fontSize: '16px',
            margin: '0 0 30px 0',
            lineHeight: '1.6'
          }}>
            This password reset link is invalid or has expired. Please request a new password reset link.
          </p>
          
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
          }}>
            <Link 
              to="/forgot-password"
              style={{
                background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                color: 'white',
                textDecoration: 'none',
                padding: '14px 24px',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(124, 152, 133, 0.3)',
                display: 'inline-block'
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
              Request New Reset Link
            </Link>
            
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

  if (isSuccess) {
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
            ✅
          </div>
          
          <h1 style={{
            color: '#2C3E50',
            fontSize: '28px',
            fontWeight: '600',
            margin: '0 0 16px 0',
            fontFamily: 'Inter, sans-serif'
          }}>
            Password Reset Successfully!
          </h1>
          
          <p style={{
            color: '#7C9885',
            fontSize: '16px',
            margin: '0 0 30px 0',
            lineHeight: '1.6'
          }}>
            Your password has been successfully reset. You can now log in with your new password.
          </p>
          
          <Link 
            to="/login"
            style={{
              background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
              color: 'white',
              textDecoration: 'none',
              padding: '14px 24px',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 12px rgba(124, 152, 133, 0.3)',
              display: 'inline-block'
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
            Go to Login
          </Link>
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
            Reset Your Password
          </h1>
          <p style={{
            color: '#7C9885',
            fontSize: '16px',
            margin: '0',
            fontWeight: '400'
          }}>
            Enter your new password below.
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

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              color: '#2C3E50',
              fontSize: '14px',
              fontWeight: '500',
              marginBottom: '8px'
            }}>
              New Password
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
              placeholder="Enter your new password"
              disabled={isLoading}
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

          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              color: '#2C3E50',
              fontSize: '14px',
              fontWeight: '500',
              marginBottom: '8px'
            }}>
              Confirm New Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '14px 16px',
                border: `2px solid ${errors.confirmPassword ? '#E74C3C' : '#E8E8E8'}`,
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
                e.target.style.borderColor = errors.confirmPassword ? '#E74C3C' : '#E8E8E8';
                e.target.style.boxShadow = 'none';
              }}
              placeholder="Confirm your new password"
              disabled={isLoading}
            />
            {errors.confirmPassword && (
              <p style={{
                color: '#E74C3C',
                fontSize: '12px',
                margin: '6px 0 0 0'
              }}>
                {errors.confirmPassword}
              </p>
            )}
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
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          paddingTop: '20px',
          borderTop: '1px solid rgba(124, 152, 133, 0.2)'
        }}>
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

export default ResetPassword;
