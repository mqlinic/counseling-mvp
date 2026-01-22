import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';

const Billing = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [payments, setPayments] = useState([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchPaymentHistory();
  }, [currentPage]);

  const fetchPaymentHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/payments/history?page=${currentPage}&limit=10`);
      setPayments(response.data.payments);
      setTotalSpent(response.data.totalSpent);
      setTotalPages(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching payment history:', error);
      setError(t('failedToLoadPaymentHistory'));
    } finally {
      setLoading(false);
    }
  };

  const fetchReceipt = async (bookingId) => {
    try {
      const response = await axios.get(`/api/payments/receipt/${bookingId}`);
      setSelectedReceipt(response.data.receipt);
      setShowReceipt(true);
    } catch (error) {
      console.error('Error fetching receipt:', error);
      setError(t('failedToLoadReceipt'));
    }
  };

  const formatCurrency = (amount, currency = 'GBP') => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: currency
    }).format(amount / 100); // Assuming amount is in pence/cents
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
      case 'paid':
        return '#10B981'; // green
      case 'refunded':
        return '#F59E0B'; // amber
      default:
        return '#6B7280'; // gray
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'paid':
        return t('paid');
      case 'refunded':
        return t('refunded');
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div>{t('loadingPaymentHistory')}</div>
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
            {t('billingAndReceipts')}
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
            {t('viewPaymentHistory')}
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

        {/* Summary Cards */}
        <div className="grid grid-3" style={{ gap: '1.5rem', marginBottom: '2rem' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#7C9885', marginBottom: '0.5rem' }}>
              {formatCurrency(totalSpent)}
            </div>
            <div style={{ color: '#64748b' }}>{t('totalSpent')}</div>
          </div>
          
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#7C9885', marginBottom: '0.5rem' }}>
              {payments.filter(p => p.paymentStatus === 'paid').length}
            </div>
            <div style={{ color: '#64748b' }}>{t('sessionsPaid')}</div>
          </div>
          
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#7C9885', marginBottom: '0.5rem' }}>
              {payments.filter(p => p.paymentStatus === 'refunded').length}
            </div>
            <div style={{ color: '#64748b' }}>{t('refunds')}</div>
          </div>
        </div>

        {/* Payment History */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">{t('paymentHistory')}</h2>
          </div>
          
          {payments.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💳</div>
              <h3 style={{ marginBottom: '0.5rem' }}>{t('noPaymentsYet')}</h3>
              <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
                {t('paymentHistoryDescription')}
              </p>
            </div>
          ) : (
            <>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('date')}</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('counselorName')}</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('session')}</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600' }}>{t('amount')}</th>
                      <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>{t('status')}</th>
                      <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: '500' }}>{formatDate(payment.createdAt)}</div>
                          <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                            {new Date(payment.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: '500' }}>
                            {payment.counselor?.fullName || payment.counselorName || 'N/A'}
                          </div>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: '500' }}>{formatDate(payment.date)}</div>
                          <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                            {payment.timeSlot} ({payment.duration} {t('minutes')})
                          </div>
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                          <div style={{ fontWeight: '600' }}>
                            {formatCurrency(payment.amount, payment.currency)}
                          </div>
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          <span style={{
                            background: `${getStatusColor(payment.paymentStatus)}20`,
                            color: getStatusColor(payment.paymentStatus),
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            fontSize: '0.875rem',
                            fontWeight: '500'
                          }}>
                            {getStatusText(payment.paymentStatus)}
                          </span>
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          {payment.paymentStatus === 'paid' && (
                            <button
                              onClick={() => fetchReceipt(payment._id)}
                              style={{
                                background: '#7C9885',
                                color: 'white',
                                border: 'none',
                                padding: '0.5rem 1rem',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '0.875rem',
                                fontWeight: '500',
                                transition: 'all 0.2s ease'
                              }}
                              onMouseEnter={(e) => {
                                e.target.style.background = '#6B8A7A';
                              }}
                              onMouseLeave={(e) => {
                                e.target.style.background = '#7C9885';
                              }}
                            >
                              {t('viewReceipt')}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{
                  padding: '1.5rem',
                  borderTop: '1px solid #e5e7eb',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '1rem'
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

        {/* Receipt Modal */}
        {showReceipt && selectedReceipt && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '2rem',
              maxWidth: '600px',
              width: '100%',
              maxHeight: '90vh',
              overflow: 'auto',
              position: 'relative'
            }}>
              <button
                onClick={() => setShowReceipt(false)}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
              
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {t('receipt')}
                </h2>
                <div style={{ color: '#64748b' }}>
                  {t('receiptNumber')}{selectedReceipt.receiptNumber}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>{t('billTo')}</h3>
                  <div style={{ color: '#64748b' }}>
                    <div>{selectedReceipt.user.fullName}</div>
                    <div>{selectedReceipt.user.email}</div>
                    {selectedReceipt.user.phoneNumber && (
                      <div>{selectedReceipt.user.phoneNumber}</div>
                    )}
                  </div>
                </div>
                
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>{t('serviceProvider')}</h3>
                  <div style={{ color: '#64748b' }}>
                    <div>{selectedReceipt.counselor?.fullName || 'N/A'}</div>
                    <div>{t('mqlinicCounselingServices')}</div>
                  </div>
                </div>
              </div>

              <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
                <div style={{ background: '#f9fafb', padding: '1rem', borderBottom: '1px solid #e5e7eb' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '1rem', fontWeight: '600' }}>
                    <div>{t('description')}</div>
                    <div>{t('date')}</div>
                    <div>{t('duration')}</div>
                    <div style={{ textAlign: 'right' }}>{t('amount')}</div>
                  </div>
                </div>
                
                <div style={{ padding: '1rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '1rem', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '500' }}>{t('counselingSession')}</div>
                      <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                        {selectedReceipt.timeSlot}
                      </div>
                    </div>
                    <div>{formatDate(selectedReceipt.date)}</div>
                    <div>{selectedReceipt.duration} {t('min')}</div>
                    <div style={{ textAlign: 'right', fontWeight: '600' }}>
                      {formatCurrency(selectedReceipt.amount, selectedReceipt.currency)}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #e5e7eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>{t('total')}</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                    {formatCurrency(selectedReceipt.amount, selectedReceipt.currency)}
                  </div>
                </div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#64748b' }}>
                  {t('paymentDate')} {formatDateTime(selectedReceipt.paymentDate)}
                </div>
              </div>

              <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                <button
                  onClick={() => {
                    // Create a printable version
                    const printWindow = window.open('', '_blank');
                    const receiptContent = document.querySelector('.receipt-content');
                    if (receiptContent) {
                      printWindow.document.write(`
                        <html>
                          <head>
                            <title>Receipt ${selectedReceipt.receiptNumber}</title>
                            <style>
                              body { font-family: Arial, sans-serif; margin: 20px; }
                              .header { text-align: center; margin-bottom: 30px; }
                              .details { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
                              .table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                              .table th, .table td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
                              .table th { background-color: #f5f5f5; }
                              .total { text-align: right; font-weight: bold; font-size: 1.2em; }
                            </style>
                          </head>
                          <body>
                            ${receiptContent.innerHTML}
                          </body>
                        </html>
                      `);
                      printWindow.document.close();
                      printWindow.print();
                    }
                  }}
                  style={{
                    background: '#7C9885',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    fontWeight: '500'
                  }}
                >
                  {t('printReceipt')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Billing;
