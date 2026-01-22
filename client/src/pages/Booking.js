import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

const Booking = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [bookingDetails, setBookingDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if user is authenticated
    if (!isAuthenticated) {
      navigate('/login', { 
        state: { from: { pathname: '/booking' } } 
      });
      return;
    }

    // Get booking details from localStorage
    const storedBooking = localStorage.getItem('pendingBooking');
    if (storedBooking) {
      setBookingDetails(JSON.parse(storedBooking));
    } else {
      // No booking details found, redirect to counselors
      navigate('/counselors');
    }
  }, [isAuthenticated, navigate]);

  const handleConfirmBooking = async () => {
    setIsLoading(true);
    
    try {
      const stored = localStorage.getItem('pendingBooking');
      if (!stored) {
        alert('Booking details missing. Please select a slot again.');
        navigate('/counselors');
        return;
      }
      const details = JSON.parse(stored);
      // Create a booking on the server
      const { data } = await axios.post('/api/bookings', {
        counselorId: details.counselorId,
        counselorName: details.counselorName,
        counselorEmail: details.counselorEmail,
        date: details.date,
        timeSlot: details.time, // already in HH:MM-HH:MM
        timeZone: details.timeZone || 'Europe/London',
        duration: 60,
        notes: ''
      });
      const bookingId = data?.booking?._id || data?.bookingId;
      if (!bookingId) {
        throw new Error('Booking creation failed');
      }
      // Navigate to payment page with real booking id
      navigate(`/payment/${bookingId}`);
      
    } catch (error) {
      console.error('Booking failed:', error?.response?.data || error);
      const msg = error?.response?.data?.message || error?.message || 'Booking failed. Please try again.';
      alert(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    localStorage.removeItem('pendingBooking');
    navigate('/counselors');
  };

  if (!bookingDetails) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FAF9F6 0%, #F5F3F0 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center', color: '#2C3E50' }}>
          <h2>Loading booking details...</h2>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FAF9F6 0%, #F5F3F0 100%)',
      padding: '2rem'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderRadius: '20px',
        padding: '3rem',
        boxShadow: '0 20px 40px rgba(44, 62, 80, 0.1)',
        border: '1px solid rgba(124, 152, 133, 0.2)'
      }}>
        <h1 style={{
          color: '#2C3E50',
          marginBottom: '2rem',
          textAlign: 'center',
          fontSize: '2.5rem',
          fontWeight: '700',
          fontFamily: 'Inter, sans-serif'
        }}>
          {t('confirmBooking')}
        </h1>

        <div style={{
          background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
          borderRadius: '15px',
          padding: '2rem',
          marginBottom: '2rem',
          color: 'white'
        }}>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>
            {t('bookingSummary')}
          </h2>
          
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <strong>{t('counselor')}:</strong> {bookingDetails.counselorName}
            </div>
            <div>
              <strong>{t('date')}:</strong> {bookingDetails.displayDate || new Date(bookingDetails.date).toLocaleDateString('en-GB')}
            </div>
            <div>
              <strong>{t('time')}:</strong> {bookingDetails.time}
              <div style={{ fontSize: '0.9em', opacity: 0.9, marginTop: '0.25rem' }}>
                {bookingDetails.timeZone ? `Your timezone: ${bookingDetails.timeZone.replace(/_/g, ' ')}` : ''}
              </div>
            </div>
            <div>
              <strong>{t('user')}:</strong> {user?.fullName || user?.preferredName || user?.email}
            </div>
          </div>
        </div>

        <div style={{
          background: '#F8F9FA',
          borderRadius: '12px',
          padding: '1.5rem',
          marginBottom: '2rem',
          border: '1px solid #E9ECEF'
        }}>
          <h3 style={{ color: '#2C3E50', marginBottom: '1rem' }}>
            {t('whatHappensNext')}
          </h3>
          <ul style={{ color: '#6C757D', lineHeight: '1.6' }}>
            <li>{t('bookingStep1')}</li>
            <li>{t('bookingStep2')}</li>
            <li>{t('bookingStep3')}</li>
            <li>{t('bookingStep4')}</li>
          </ul>
        </div>

        <div style={{
          display: 'flex',
          gap: '1rem',
          justifyContent: 'center'
        }}>
          <button
            onClick={handleCancel}
            style={{
              padding: '1rem 2rem',
              background: 'transparent',
              border: '2px solid #7C9885',
              borderRadius: '12px',
              color: '#7C9885',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              fontFamily: 'Inter, sans-serif'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#7C9885';
              e.target.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.color = '#7C9885';
            }}
          >
            {t('cancel')}
          </button>

          <button
            onClick={handleConfirmBooking}
            disabled={isLoading}
            style={{
              padding: '1rem 2rem',
              background: isLoading 
                ? 'linear-gradient(135deg, #A8B5A0 0%, #9BA896 100%)'
                : 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
              border: 'none',
              borderRadius: '12px',
              color: 'white',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              fontFamily: 'Inter, sans-serif',
              boxShadow: '0 4px 12px rgba(124, 152, 133, 0.3)'
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(124, 152, 133, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(124, 152, 133, 0.3)';
              }
            }}
          >
            {isLoading ? t('confirming') : t('confirmBooking')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Booking;