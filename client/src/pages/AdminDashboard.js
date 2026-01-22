import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  
  // Overview stats
  const [stats, setStats] = useState({});
  
  // Clients
  const [clients, setClients] = useState([]);
  const [clientsPage, setClientsPage] = useState(1);
  const [clientsTotal, setClientsTotal] = useState(0);
  const [clientSearch, setClientSearch] = useState('');
  
  // Counselors
  const [counselors, setCounselors] = useState([]);
  const [counselorsPage, setCounselorsPage] = useState(1);
  const [counselorsTotal, setCounselorsTotal] = useState(0);
  const [counselorSearch, setCounselorSearch] = useState('');
  
  // Bookings
  const [bookings, setBookings] = useState([]);
  const [bookingsPage, setBookingsPage] = useState(1);
  const [bookingsTotal, setBookingsTotal] = useState(0);
  const [bookingFilter, setBookingFilter] = useState('');
  const [bookingType, setBookingType] = useState('');
  
  // Invoices
  const [invoices, setInvoices] = useState([]);
  const [invoicesPage, setInvoicesPage] = useState(1);
  const [invoicesTotal, setInvoicesTotal] = useState(0);
  const [invoiceFilter, setInvoiceFilter] = useState('');

  // Session Notes
  const [sessionNotes, setSessionNotes] = useState([]);
  const [notesPage, setNotesPage] = useState(1);
  const [notesTotal, setNotesTotal] = useState(0);

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchStats();
    } else if (activeTab === 'clients') {
      fetchClients();
    } else if (activeTab === 'counselors') {
      fetchCounselors();
    } else if (activeTab === 'bookings') {
      fetchBookings();
    } else if (activeTab === 'invoices') {
      fetchInvoices();
    } else if (activeTab === 'notes') {
      fetchSessionNotes();
    }
  }, [activeTab, clientsPage, counselorsPage, bookingsPage, invoicesPage, notesPage, clientSearch, counselorSearch, bookingFilter, bookingType, invoiceFilter]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/clients', {
        params: { page: clientsPage, limit: 20, search: clientSearch }
      });
      setClients(response.data.clients);
      setClientsTotal(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCounselors = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/counselors', {
        params: { page: counselorsPage, limit: 20, search: counselorSearch }
      });
      setCounselors(response.data.counselors);
      setCounselorsTotal(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching counselors:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/bookings', {
        params: { page: bookingsPage, limit: 20, status: bookingFilter, type: bookingType }
      });
      setBookings(response.data.bookings);
      setBookingsTotal(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/invoices', {
        params: { page: invoicesPage, limit: 20, paymentStatus: invoiceFilter }
      });
      setInvoices(response.data.invoices);
      setInvoicesTotal(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSessionNotes = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/session-notes', {
        params: { page: notesPage, limit: 20 }
      });
      setSessionNotes(response.data.notes);
      setNotesTotal(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching session notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return `£${amount.toFixed(2)}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
      case 'paid':
        return '#10B981';
      case 'completed':
        return '#3B82F6';
      case 'cancelled':
        return '#EF4444';
      case 'pending':
        return '#F59E0B';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status) => {
    return t(status) || status;
  };

  const renderOverview = () => (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
        {t('businessOverview') || 'Business Overview'}
      </h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        {/* Total Revenue */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            {t('totalRevenue') || 'Total Revenue'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10B981' }}>
            {formatCurrency(stats.totalRevenue || 0)}
          </div>
        </div>

        {/* Month Revenue */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            {t('thisMonthRevenue') || 'This Month Revenue'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3B82F6' }}>
            {formatCurrency(stats.monthRevenue || 0)}
          </div>
        </div>

        {/* Total Clients */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            {t('totalClients') || 'Total Clients'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#7C9885' }}>
            {stats.totalClients || 0}
          </div>
        </div>

        {/* Total Counselors */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            {t('totalCounselors') || 'Total Counselors'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#8B5CF6' }}>
            {stats.totalCounselors || 0}
          </div>
        </div>

        {/* Total Bookings */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            {t('totalBookings') || 'Total Bookings'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
            {stats.totalBookings || 0}
          </div>
        </div>

        {/* Upcoming Bookings */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            {t('upcomingBookings') || 'Upcoming Bookings'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#F59E0B' }}>
            {stats.upcomingBookings || 0}
          </div>
        </div>

        {/* Completed Bookings */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            {t('completedBookings') || 'Completed Sessions'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10B981' }}>
            {stats.completedBookings || 0}
          </div>
        </div>

        {/* Cancelled Bookings */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            {t('cancelledBookings') || 'Cancelled Sessions'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#EF4444' }}>
            {stats.cancelledBookings || 0}
          </div>
        </div>
      </div>
    </div>
  );

  const renderClients = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
          {t('allClients') || 'All Clients'}
        </h2>
        <input
          type="text"
          placeholder={t('searchClients') || 'Search clients...'}
          value={clientSearch}
          onChange={(e) => {
            setClientSearch(e.target.value);
            setClientsPage(1);
          }}
          style={{
            padding: '0.5rem 1rem',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            width: '300px'
          }}
        />
      </div>

      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('fullName')}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('email')}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('phone')}</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>{t('bookings') || 'Bookings'}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('lastBooking') || 'Last Booking'}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('joinedDate') || 'Joined'}</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '500' }}>{client.fullName}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>{client.email}</td>
                  <td style={{ padding: '1rem' }}>{client.phoneNumber || 'N/A'}</td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{ fontWeight: '600' }}>{client.bookingCount || 0}</span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {client.lastBooking ? formatDate(client.lastBooking) : 'N/A'}
                  </td>
                  <td style={{ padding: '1rem' }}>{formatDate(client.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {clientsTotal > 1 && (
          <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center', gap: '1rem', borderTop: '1px solid #e5e7eb' }}>
            <button
              onClick={() => setClientsPage(prev => Math.max(1, prev - 1))}
              disabled={clientsPage === 1}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                background: clientsPage === 1 ? '#f9fafb' : 'white',
                borderRadius: '6px',
                cursor: clientsPage === 1 ? 'not-allowed' : 'pointer'
              }}
            >
              {t('previous')}
            </button>
            <span style={{ padding: '0.5rem 1rem' }}>
              {t('pageOf')} {clientsPage} {t('of')} {clientsTotal}
            </span>
            <button
              onClick={() => setClientsPage(prev => Math.min(clientsTotal, prev + 1))}
              disabled={clientsPage === clientsTotal}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                background: clientsPage === clientsTotal ? '#f9fafb' : 'white',
                borderRadius: '6px',
                cursor: clientsPage === clientsTotal ? 'not-allowed' : 'pointer'
              }}
            >
              {t('next')}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderCounselors = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
          {t('allCounselors') || 'All Counselors'}
        </h2>
        <input
          type="text"
          placeholder={t('searchCounselors') || 'Search counselors...'}
          value={counselorSearch}
          onChange={(e) => {
            setCounselorSearch(e.target.value);
            setCounselorsPage(1);
          }}
          style={{
            padding: '0.5rem 1rem',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            width: '300px'
          }}
        />
      </div>

      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('fullName')}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('email')}</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>{t('totalSessions') || 'Total'}</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>{t('completed')}</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>{t('upcoming') || 'Upcoming'}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('specializations') || 'Specializations'}</th>
              </tr>
            </thead>
            <tbody>
              {counselors.map((counselor) => (
                <tr key={counselor._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '500' }}>{counselor.fullName}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>{counselor.email}</td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{ fontWeight: '600' }}>{counselor.bookingCount || 0}</span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{ color: '#10B981', fontWeight: '600' }}>{counselor.completedCount || 0}</span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{ color: '#F59E0B', fontWeight: '600' }}>{counselor.upcomingCount || 0}</span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {counselor.specializations?.join(', ') || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {counselorsTotal > 1 && (
          <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center', gap: '1rem', borderTop: '1px solid #e5e7eb' }}>
            <button
              onClick={() => setCounselorsPage(prev => Math.max(1, prev - 1))}
              disabled={counselorsPage === 1}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                background: counselorsPage === 1 ? '#f9fafb' : 'white',
                borderRadius: '6px',
                cursor: counselorsPage === 1 ? 'not-allowed' : 'pointer'
              }}
            >
              {t('previous')}
            </button>
            <span style={{ padding: '0.5rem 1rem' }}>
              {t('pageOf')} {counselorsPage} {t('of')} {counselorsTotal}
            </span>
            <button
              onClick={() => setCounselorsPage(prev => Math.min(counselorsTotal, prev + 1))}
              disabled={counselorsPage === counselorsTotal}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                background: counselorsPage === counselorsTotal ? '#f9fafb' : 'white',
                borderRadius: '6px',
                cursor: counselorsPage === counselorsTotal ? 'not-allowed' : 'pointer'
              }}
            >
              {t('next')}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderBookings = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
          {t('allBookings') || 'All Bookings'}
        </h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <select
            value={bookingType}
            onChange={(e) => {
              setBookingType(e.target.value);
              setBookingsPage(1);
            }}
            style={{
              padding: '0.5rem 1rem',
              border: '1px solid #d1d5db',
              borderRadius: '6px'
            }}
          >
            <option value="">{t('allTypes') || 'All Types'}</option>
            <option value="upcoming">{t('upcoming') || 'Upcoming'}</option>
            <option value="past">{t('past') || 'Past'}</option>
          </select>
          <select
            value={bookingFilter}
            onChange={(e) => {
              setBookingFilter(e.target.value);
              setBookingsPage(1);
            }}
            style={{
              padding: '0.5rem 1rem',
              border: '1px solid #d1d5db',
              borderRadius: '6px'
            }}
          >
            <option value="">{t('allStatuses') || 'All Statuses'}</option>
            <option value="pending">{t('pending')}</option>
            <option value="confirmed">{t('confirmed')}</option>
            <option value="paid">{t('paid')}</option>
            <option value="completed">{t('completed')}</option>
            <option value="cancelled">{t('cancelled')}</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('date')}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('time')}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('client') || 'Client'}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('counselor') || 'Counselor'}</th>
                <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600' }}>{t('amount')}</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>{t('status')}</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '500' }}>{formatDate(booking.date)}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>{booking.timeSlot}</td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '500' }}>{booking.user?.fullName || 'N/A'}</div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{booking.user?.email}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '500' }}>{booking.counselor?.fullName || 'N/A'}</div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: '600' }}>
                    {formatCurrency(booking.amount)}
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

        {bookingsTotal > 1 && (
          <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center', gap: '1rem', borderTop: '1px solid #e5e7eb' }}>
            <button
              onClick={() => setBookingsPage(prev => Math.max(1, prev - 1))}
              disabled={bookingsPage === 1}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                background: bookingsPage === 1 ? '#f9fafb' : 'white',
                borderRadius: '6px',
                cursor: bookingsPage === 1 ? 'not-allowed' : 'pointer'
              }}
            >
              {t('previous')}
            </button>
            <span style={{ padding: '0.5rem 1rem' }}>
              {t('pageOf')} {bookingsPage} {t('of')} {bookingsTotal}
            </span>
            <button
              onClick={() => setBookingsPage(prev => Math.min(bookingsTotal, prev + 1))}
              disabled={bookingsPage === bookingsTotal}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                background: bookingsPage === bookingsTotal ? '#f9fafb' : 'white',
                borderRadius: '6px',
                cursor: bookingsPage === bookingsTotal ? 'not-allowed' : 'pointer'
              }}
            >
              {t('next')}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderInvoices = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
          {t('allInvoices') || 'All Invoices'}
        </h2>
        <select
          value={invoiceFilter}
          onChange={(e) => {
            setInvoiceFilter(e.target.value);
            setInvoicesPage(1);
          }}
          style={{
            padding: '0.5rem 1rem',
            border: '1px solid #d1d5db',
            borderRadius: '6px'
          }}
        >
          <option value="">{t('allPayments') || 'All Payments'}</option>
          <option value="paid">{t('paid')}</option>
          <option value="pending">{t('pending')}</option>
          <option value="failed">{t('paymentFailed') || 'Failed'}</option>
          <option value="refunded">{t('refunded') || 'Refunded'}</option>
        </select>
      </div>

      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('invoiceDate') || 'Date'}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('client') || 'Client'}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('counselor') || 'Counselor'}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('sessionDate') || 'Session'}</th>
                <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600' }}>{t('amount')}</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>{t('paymentStatus') || 'Payment'}</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '500' }}>{formatDate(invoice.createdAt)}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '500' }}>{invoice.user?.fullName || 'N/A'}</div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{invoice.user?.email}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {invoice.counselor?.fullName || 'N/A'}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div>{formatDate(invoice.date)}</div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{invoice.timeSlot}</div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: '600' }}>
                    {formatCurrency(invoice.amount)}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{
                      background: invoice.paymentStatus === 'paid' ? '#10B98120' : 
                                 invoice.paymentStatus === 'failed' ? '#EF444420' : '#F59E0B20',
                      color: invoice.paymentStatus === 'paid' ? '#10B981' : 
                             invoice.paymentStatus === 'failed' ? '#EF4444' : '#F59E0B',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      fontWeight: '500'
                    }}>
                      {getStatusText(invoice.paymentStatus)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {invoicesTotal > 1 && (
          <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center', gap: '1rem', borderTop: '1px solid #e5e7eb' }}>
            <button
              onClick={() => setInvoicesPage(prev => Math.max(1, prev - 1))}
              disabled={invoicesPage === 1}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                background: invoicesPage === 1 ? '#f9fafb' : 'white',
                borderRadius: '6px',
                cursor: invoicesPage === 1 ? 'not-allowed' : 'pointer'
              }}
            >
              {t('previous')}
            </button>
            <span style={{ padding: '0.5rem 1rem' }}>
              {t('pageOf')} {invoicesPage} {t('of')} {invoicesTotal}
            </span>
            <button
              onClick={() => setInvoicesPage(prev => Math.min(invoicesTotal, prev + 1))}
              disabled={invoicesPage === invoicesTotal}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                background: invoicesPage === invoicesTotal ? '#f9fafb' : 'white',
                borderRadius: '6px',
                cursor: invoicesPage === invoicesTotal ? 'not-allowed' : 'pointer'
              }}
            >
              {t('next')}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderSessionNotes = () => (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
        {t('sessionNotes') || 'Session Notes'}
      </h2>

      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('date')}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('client') || 'Client'}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('counselor') || 'Counselor'}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('noteType') || 'Type'}</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>{t('noteContent') || 'Content'}</th>
              </tr>
            </thead>
            <tbody>
              {sessionNotes.map((note) => (
                <tr key={note._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '500' }}>{formatDate(note.createdAt)}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '500' }}>{note.client?.fullName || 'N/A'}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {note.counselor?.fullName || 'N/A'}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      background: '#7C988520',
                      color: '#5C7C6C',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      fontWeight: '500'
                    }}>
                      {getStatusText(note.noteType)}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', maxWidth: '400px' }}>
                    <div style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {note.content}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {notesTotal > 1 && (
          <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center', gap: '1rem', borderTop: '1px solid #e5e7eb' }}>
            <button
              onClick={() => setNotesPage(prev => Math.max(1, prev - 1))}
              disabled={notesPage === 1}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                background: notesPage === 1 ? '#f9fafb' : 'white',
                borderRadius: '6px',
                cursor: notesPage === 1 ? 'not-allowed' : 'pointer'
              }}
            >
              {t('previous')}
            </button>
            <span style={{ padding: '0.5rem 1rem' }}>
              {t('pageOf')} {notesPage} {t('of')} {notesTotal}
            </span>
            <button
              onClick={() => setNotesPage(prev => Math.min(notesTotal, prev + 1))}
              disabled={notesPage === notesTotal}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                background: notesPage === notesTotal ? '#f9fafb' : 'white',
                borderRadius: '6px',
                cursor: notesPage === notesTotal ? 'not-allowed' : 'pointer'
              }}
            >
              {t('next')}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  if (user?.role !== 'admin') {
    return (
      <div style={{ padding: '2rem 0' }}>
        <div className="container">
          <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
            <h2>{t('accessDenied') || 'Access Denied'}</h2>
            <p style={{ color: '#64748b', marginTop: '1rem' }}>
              {t('adminAccessOnly') || 'This page is only accessible to administrators.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <div className="text-center mb-6">
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            {t('adminDashboard') || 'Admin Dashboard'}
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
            {t('manageBusinessOperations') || 'Manage your business operations'}
          </p>
        </div>

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '2rem',
          overflowX: 'auto',
          borderBottom: '2px solid #e5e7eb'
        }}>
          {[
            { id: 'overview', label: t('overview') || 'Overview' },
            { id: 'clients', label: t('clients') || 'Clients' },
            { id: 'counselors', label: t('counselors') || 'Counselors' },
            { id: 'bookings', label: t('bookings') || 'Bookings' },
            { id: 'invoices', label: t('invoices') || 'Invoices' },
            { id: 'notes', label: t('notes') || 'Notes' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '1rem 1.5rem',
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === tab.id ? '3px solid #7C9885' : '3px solid transparent',
                color: activeTab === tab.id ? '#7C9885' : '#64748b',
                fontWeight: activeTab === tab.id ? '600' : '500',
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div>{t('loading') || 'Loading...'}</div>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'clients' && renderClients()}
            {activeTab === 'counselors' && renderCounselors()}
            {activeTab === 'bookings' && renderBookings()}
            {activeTab === 'invoices' && renderInvoices()}
            {activeTab === 'notes' && renderSessionNotes()}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
