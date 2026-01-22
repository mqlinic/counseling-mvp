import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';

const MyBookings = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchBookings();
  }, [currentPage]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/bookings?page=${currentPage}&limit=10`);
      setBookings(response.data.bookings);
      setTotalPages(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError(t('failedToLoadBookings'));
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (date) => {
    return new Date(date).toLocaleString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
      case 'paid':
        return '#10B981'; // green
      case 'completed':
        return '#3B82F6'; // blue
      case 'cancelled':
        return '#EF4444'; // red
      case 'pending':
        return '#F59E0B'; // amber
      default:
        return '#6B7280'; // gray
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'confirmed':
        return t('confirmed');
      case 'paid':
        return t('paid');
      case 'completed':
        return t('completed');
      case 'cancelled':
        return t('cancelled');
      case 'pending':
        return t('pending');
      default:
        return status;
    }
  };

  const isUpcoming = (booking) => {
    const bookingTime = new Date(booking.startAt || booking.date);
    const now = new Date();
    return bookingTime > now && booking.status !== 'cancelled' && booking.status !== 'completed';
  };

  const upcomingBookings = bookings.filter(isUpcoming).sort((a, b) => {
    const dateA = new Date(a.startAt || a.date);
    const dateB = new Date(b.startAt || b.date);
    return dateA - dateB; // Ascending: soonest first
  });
  
  const pastBookings = bookings.filter(b => !isUpcoming(b)).sort((a, b) => {
    const dateA = new Date(a.startAt || a.date);
    const dateB = new Date(b.startAt || b.date);
    return dateB - dateA; // Descending: most recent first
  });

  if (loading) {
    return (
      <div style={{ padding: '2rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div>{t('loadingBookings')}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <div className="text-center mb-6">
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            {t('myBookingsTitle')}
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
            {t('manageAppointments')}
          </p>
        </div>

        {error && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '2rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="card">
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
              <h3 style={{ marginBottom: '0.5rem' }}>{t('noBookingsYet')}</h3>
              <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
                {t('bookingsDescription')}
              </p>
              <a
                href="/counselors"
                style={{
                  display: 'inline-block',
                  background: '#7C9885',
                  color: 'white',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: '500'
                }}
              >
                {t('findCounselor')}
              </a>
            </div>
          </div>
        ) : (
          <>
            {/* Upcoming Bookings */}
            {upcomingBookings.length > 0 && (
              <div className="card" style={{ marginBottom: '2rem' }}>
                <div className="card-header">
                  <h2 className="card-title">{t('upcomingBookings')}</h2>
                </div>
                
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('date')}</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('counselorName')}</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('time')}</th>
                        <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600' }}>{t('amount')}</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>{t('status')}</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>{t('meetingLink')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {upcomingBookings.map((booking) => (
                        <tr key={booking._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: '500' }}>{formatDate(booking.date)}</div>
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: '500' }}>
                              {booking.counselor?.fullName || booking.counselorName || 'N/A'}
                            </div>
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: '500' }}>{booking.timeSlot}</div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                              {booking.duration} {t('minutes')}
                            </div>
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'right' }}>
                            <div style={{ fontWeight: '600' }}>
                              £{booking.amount.toFixed(2)}
                            </div>
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'center' }}>
                            <span style={{
                              background: `${getStatusColor(booking.status)}20`,
                              color: getStatusColor(booking.status),
                              padding: '0.25rem 0.75rem',
                              borderRadius: '9999px',
                              fontSize: '0.875rem',
                              fontWeight: '500'
                            }}>
                              {getStatusText(booking.status)}
                            </span>
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'center' }}>
                            {booking.meetingLink ? (
                              <a
                                href={booking.meetingLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  display: 'inline-block',
                                  background: '#7C9885',
                                  color: 'white',
                                  padding: '0.5rem 1rem',
                                  borderRadius: '6px',
                                  textDecoration: 'none',
                                  fontSize: '0.875rem',
                                  fontWeight: '500',
                                  transition: 'background 0.2s'
                                }}
                                onMouseEnter={(e) => e.target.style.background = '#5C7C6C'}
                                onMouseLeave={(e) => e.target.style.background = '#7C9885'}
                              >
                                {t('joinMeeting')}
                              </a>
                            ) : (
                              <div style={{ fontSize: '0.875rem', color: '#9ca3af', fontStyle: 'italic' }}>
                                {booking.status === 'pending' ? t('pendingPayment') : t('linkNotAvailable')}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Past Bookings */}
            {pastBookings.length > 0 && (
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">{t('pastBookings')}</h2>
                </div>
                
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('date')}</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('counselorName')}</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('time')}</th>
                        <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600' }}>{t('amount')}</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>{t('status')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pastBookings.map((booking) => (
                        <tr key={booking._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: '500' }}>{formatDate(booking.date)}</div>
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: '500' }}>
                              {booking.counselor?.fullName || booking.counselorName || 'N/A'}
                            </div>
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: '500' }}>{booking.timeSlot}</div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                              {booking.duration} {t('minutes')}
                            </div>
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'right' }}>
                            <div style={{ fontWeight: '600' }}>
                              £{booking.amount.toFixed(2)}
                            </div>
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'center' }}>
                            <span style={{
                              background: `${getStatusColor(booking.status)}20`,
                              color: getStatusColor(booking.status),
                              padding: '0.25rem 0.75rem',
                              borderRadius: '9999px',
                              fontSize: '0.875rem',
                              fontWeight: '500'
                            }}>
                              {getStatusText(booking.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{
                padding: '1.5rem',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '1rem',
                marginTop: '2rem'
              }}>
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '0.5rem 1rem',
                    border: '1px solid #d1d5db',
                    background: currentPage === 1 ? '#f9fafb' : 'white',
                    color: currentPage === 1 ? '#9ca3af' : '#374151',
                    borderRadius: '6px',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                  }}
                >
                  {t('previous')}
                </button>
                
                <span style={{ color: '#64748b' }}>
                  {t('pageOf')} {currentPage} {t('of')} {totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '0.5rem 1rem',
                    border: '1px solid #d1d5db',
                    background: currentPage === totalPages ? '#f9fafb' : 'white',
                    color: currentPage === totalPages ? '#9ca3af' : '#374151',
                    borderRadius: '6px',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                  }}
                >
                  {t('next')}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyBookings; 