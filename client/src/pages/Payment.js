import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Elements, useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { useStripe as useStripeCtx } from '../contexts/StripeContext';
import { useLanguage } from '../contexts/LanguageContext';

const CheckoutForm = ({ bookingId }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState('');
  const [amount, setAmount] = useState(null);
  const [currency, setCurrency] = useState('gbp');
  const [clientSecret, setClientSecret] = useState(null);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch booking details and initialize payment intent
  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        // Fetch booking details
        const bookingRes = await axios.get(`/api/bookings/${bookingId}`);
        if (!mounted) return;
        setBooking(bookingRes.data.booking);

        // Initialize payment intent
        const { data } = await axios.post('/api/payments/create-payment-intent', { bookingId });
        if (!mounted) return;
        setAmount(data.amount);
        setCurrency(data.currency || 'gbp');
        setClientSecret(data.clientSecret);
        setLoading(false);
      } catch (e) {
        setError(e.response?.data?.message || t('failedToInitialize') || 'Failed to initialize payment.');
        setLoading(false);
      }
    };
    init();
    return () => { mounted = false; };
  }, [bookingId, t]);

  const handlePay = async () => {
    setError('');
    if (!stripe || !elements) return;
    setIsPaying(true);
    try {
      let secret = clientSecret;
      if (!secret) {
        const { data } = await axios.post('/api/payments/create-payment-intent', { bookingId });
        setAmount(data.amount);
        setCurrency(data.currency || 'gbp');
        secret = data.clientSecret;
        setClientSecret(secret);
      }
      const card = elements.getElement(CardElement);
      const result = await stripe.confirmCardPayment(secret, { payment_method: { card } });
      if (result.error) {
        setError(result.error.message || t('paymentFailed') || 'Payment failed');
        setIsPaying(false);
        return;
      }
      await axios.post('/api/payments/confirm-payment', {
        bookingId,
        paymentIntentId: result.paymentIntent.id
      });
      alert(t('paymentSuccess') || 'Payment successful! A Google Meet invite has been emailed to you.\n\nNote: Please check your spam folder if you don\'t see the email in your inbox.');
      navigate('/', { replace: true });
    } catch (e) {
      setError(e.response?.data?.message || e.message || t('paymentFailed') || 'Payment failed');
    } finally {
      setIsPaying(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <p style={{ color: '#7C9885', fontSize: '1.1rem' }}>{t('loading') || 'Loading'}...</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <p style={{ color: '#e11d48' }}>{error || t('bookingNotFound') || 'Booking not found'}</p>
      </div>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(t('locale') || 'en-GB', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: window.innerWidth > 768 ? '1fr 1fr' : '1fr',
      gap: '2rem',
      maxWidth: '1200px',
      margin: '0 auto'
    }}>
      {/* Left: Booking Summary */}
      <div style={{
        background: 'linear-gradient(135deg, #F5F1ED 0%, #FAF9F6 100%)',
        padding: '2rem',
        borderRadius: '16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        border: '1px solid #E8E4E0'
      }}>
        <h2 style={{ 
          color: '#7C9885', 
          marginBottom: '1.5rem',
          fontSize: '1.5rem',
          fontWeight: '700'
        }}>
          {t('bookingSummary') || '預約摘要'}
        </h2>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
        }}>
          <div style={{ marginBottom: '1rem' }}>
            <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
              {t('counselor') || '諮詢師'}
            </p>
            <p style={{ color: '#2C3E50', fontSize: '1.1rem', fontWeight: '600' }}>
              {booking.counselorName}
            </p>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
              {t('date') || '日期'}
            </p>
            <p style={{ color: '#2C3E50', fontSize: '1rem', fontWeight: '500' }}>
              {formatDate(booking.date)}
            </p>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
              {t('time') || '時間'}
            </p>
            <p style={{ color: '#2C3E50', fontSize: '1rem', fontWeight: '500' }}>
              {booking.timeSlot}
            </p>
            <p style={{ color: '#64748b', fontSize: '0.8rem', fontStyle: 'italic' }}>
              {t('yourTimezone') || '您的時區'}: {booking.clientTimeZone || booking.displayTimeZone || 'GMT'}
            </p>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
              {t('duration') || '時長'}
            </p>
            <p style={{ color: '#2C3E50', fontSize: '1rem', fontWeight: '500' }}>
              {booking.duration} {t('minutes') || '分鐘'}
            </p>
          </div>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            marginBottom: '0.75rem',
            paddingBottom: '0.75rem',
            borderBottom: '1px solid #E8E4E0'
          }}>
            <span style={{ color: '#64748b' }}>{t('sessionFee') || '課程費用'}:</span>
            <span style={{ color: '#2C3E50', fontWeight: '500' }}>
              £{booking.amount.toFixed(2)}
            </span>
          </div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            marginBottom: '0.75rem'
          }}>
            <span style={{ color: '#64748b' }}>{t('tax') || '稅金'}:</span>
            <span style={{ color: '#2C3E50', fontWeight: '500' }}>£0.00</span>
          </div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            paddingTop: '0.75rem',
            borderTop: '2px solid #7C9885'
          }}>
            <span style={{ color: '#7C9885', fontWeight: '700', fontSize: '1.1rem' }}>
              {t('total') || '總計'}:
            </span>
            <span style={{ color: '#7C9885', fontWeight: '700', fontSize: '1.1rem' }}>
              £{booking.amount.toFixed(2)}
            </span>
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #E8F5E8 0%, #F0F9F0 100%)',
          padding: '1rem',
          borderRadius: '12px',
          border: '1px solid #A8B5A0'
        }}>
          <p style={{ color: '#7C9885', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
            ✓ {t('included') || '包含'}:
          </p>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#2C3E50', fontSize: '0.875rem' }}>
            <li>{t('googleMeetLink') || 'Google Meet 視訊連結'}</li>
            <li>{t('emailConfirmation') || 'Email 確認通知'}</li>
            <li>{t('calendarReminder') || '自動添加到日曆'}</li>
          </ul>
        </div>
      </div>

      {/* Right: Payment Form */}
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        border: '1px solid #E8E4E0'
      }}>
        <h2 style={{ 
          color: '#2C3E50', 
          marginBottom: '1.5rem',
          fontSize: '1.5rem',
          fontWeight: '700'
        }}>
          {t('paymentMethod') || '付款方式'}
        </h2>

        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ 
            display: 'flex', 
            gap: '1rem', 
            marginBottom: '1rem',
            justifyContent: 'center'
          }}>
            <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" style={{ height: '24px' }} />
            <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" style={{ height: '24px' }} />
            <img src="https://upload.wikimedia.org/wikipedia/commons/3/30/American_Express_logo.svg" alt="Amex" style={{ height: '24px' }} />
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ 
            display: 'block', 
            color: '#2C3E50', 
            fontWeight: '600', 
            marginBottom: '0.5rem',
            fontSize: '0.95rem'
          }}>
            {t('cardDetails') || '卡片資訊'}
          </label>
          <div style={{ 
            padding: '1rem', 
            background: '#F8F9FA', 
            borderRadius: '12px', 
            border: '2px solid #E8E4E0',
            transition: 'border-color 0.3s ease'
          }}>
            <CardElement options={{ 
              hidePostalCode: true,
              style: {
                base: {
                  fontSize: '16px',
                  color: '#2C3E50',
                  '::placeholder': {
                    color: '#9ca3af',
                  },
                },
              }
            }} />
          </div>
        </div>

        {error && (
          <div style={{ 
            background: '#FEE2E2', 
            border: '1px solid #FCA5A5',
            borderRadius: '8px',
            padding: '1rem',
            marginBottom: '1rem'
          }}>
            <p style={{ color: '#DC2626', margin: 0, fontSize: '0.9rem' }}>
              ⚠️ {error}
            </p>
          </div>
        )}

        <button 
          onClick={handlePay} 
          disabled={isPaying || !stripe} 
          style={{
            width: '100%',
            marginTop: '1rem',
            padding: '1rem 1.5rem',
            borderRadius: '12px',
            border: 'none',
            background: isPaying ? '#9BA896' : 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
            color: '#fff',
            fontSize: '1.1rem',
            fontWeight: '700',
            cursor: isPaying ? 'not-allowed' : 'pointer',
            boxShadow: '0 4px 15px rgba(124, 152, 133, 0.3)',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
          onMouseEnter={(e) => {
            if (!isPaying && stripe) {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(124, 152, 133, 0.4)';
            }
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 15px rgba(124, 152, 133, 0.3)';
          }}
        >
          {isPaying ? (
            <>
              <span>⏳ {t('processing') || '處理中'}...</span>
            </>
          ) : (
            <>
              <span>{t('securePayment') || '安全付款'} £{booking.amount.toFixed(2)}</span>
            </>
          )}
        </button>

        <div style={{ 
          marginTop: '1.5rem', 
          textAlign: 'center',
          padding: '1rem',
          background: 'linear-gradient(135deg, #F5F1ED 0%, #FAF9F6 100%)',
          borderRadius: '8px'
        }}>
          <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>
            🔒 {t('secureEncryption') || '256-bit SSL 加密保護'}
          </p>
          <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0.25rem 0 0 0' }}>
            {t('poweredByStripe') || '由 Stripe 提供安全支付服務'}
          </p>
        </div>
      </div>
    </div>
  );
};

const Payment = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [error, setError] = useState('');
  const { stripePromise } = useStripeCtx();

  useEffect(() => {
    const init = async () => {
      try {
        const pending = localStorage.getItem('pendingBooking');
        if (!pending) {
          navigate('/counselors', { replace: true });
          return;
        }
      } catch (e) {
        setError(t('failedToInitialize') || 'Failed to initialize payment.');
      }
    };
    init();
  }, [bookingId, navigate, t]);

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FAF9F6 0%, #F5F1ED 100%)',
      padding: '2rem 1rem'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ 
            color: '#7C9885', 
            fontSize: '2rem', 
            fontWeight: '700',
            marginBottom: '0.5rem'
          }}>
            {t('completePayment') || '完成付款'}
          </h1>
          <p style={{ color: '#64748b', fontSize: '1rem' }}>
            {t('paymentSecure') || '您的付款資訊已通過加密保護'}
          </p>
        </div>

        {/* Payment Form */}
        <div style={{ background: 'transparent' }}>
          {error && (
            <div style={{ 
              background: '#FEE2E2', 
              border: '1px solid #FCA5A5',
              borderRadius: '12px',
              padding: '1.5rem',
              marginBottom: '2rem',
              textAlign: 'center'
            }}>
              <p style={{ color: '#DC2626', fontSize: '1.1rem', margin: 0 }}>
                ⚠️ {error}
              </p>
            </div>
          )}
          {!error && (
            stripePromise ? (
              <Elements stripe={stripePromise}>
                <CheckoutForm bookingId={bookingId} />
              </Elements>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: '#7C9885', fontSize: '1.1rem' }}>
                  {t('loadingPayment') || 'Loading payment'}...
                </p>
              </div>
            )
          )}
        </div>

        {/* Trust Indicators */}
        <div style={{ 
          marginTop: '3rem', 
          textAlign: 'center',
          padding: '1.5rem',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            gap: '2rem',
            flexWrap: 'wrap',
            color: '#64748b',
            fontSize: '0.9rem'
          }}>
            <span>🔒 {t('sslEncrypted') || 'SSL 加密'}</span>
            <span>💳 {t('allMajorCards') || '支援主要信用卡'}</span>
            <span>🛡️ {t('refundPolicy') || '退款保證'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment; 