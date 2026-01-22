import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Link } from 'react-router-dom';
import AvailabilityManager from '../components/AvailabilityManager';

const CounselorPortal = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [profileReady, setProfileReady] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, total: 1 });
  const [allBookings, setAllBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  
  // Client Profile Modal States
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientNotes, setClientNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [showClientModal, setShowClientModal] = useState(false);
  
  // Session Notes States
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const [noteType, setNoteType] = useState('general');
  const [savingNote, setSavingNote] = useState(false);

  // Tab management
  const [activeTab, setActiveTab] = useState('schedule'); // 'schedule' or 'availability'

  const fetchSchedule = async (page = 1) => {
    try {
      setIsLoading(true);
      const res = await axios.get(`/api/bookings/counselor/schedule?page=${page}&limit=50`);
      setBookings(res.data.bookings || []);
      setAllBookings(res.data.bookings || []);
      setPagination(res.data.pagination || { current: 1, total: 1 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load schedule');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        // Ensure axios has auth header (just in case effect ordering caused a race)
        const t = localStorage.getItem('token');
        if (t) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
        }
        // Ensure counselor profile exists
        await axios.post('/api/counselors/ensure-profile');
        setProfileReady(true);
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to ensure counselor profile');
      }
      fetchSchedule(1);
    };
    bootstrap();
  }, []);

  // Fetch client profile and their notes
  const fetchClientProfile = async (clientId) => {
    try {
      setLoadingNotes(true);
      const notesRes = await axios.get(`/api/session-notes/client/${clientId}`);
      setClientNotes(notesRes.data.notes || []);
    } catch (err) {
      console.error('Failed to load client notes:', err);
      setClientNotes([]);
    } finally {
      setLoadingNotes(false);
    }
  };

  // Open client profile modal
  const openClientProfile = async (booking) => {
    const client = booking.user;
    if (!client) return;
    setSelectedClient(client);
    setSelectedBooking(booking);
    setShowClientModal(true);
    await fetchClientProfile(client._id);
  };

  // Open notes modal for a booking
  const openNotesModal = (booking) => {
    setSelectedBooking(booking);
    setNoteContent('');
    setNoteType('general');
    setShowNotesModal(true);
  };

  // Save a new note
  const saveNote = async () => {
    if (!noteContent.trim() || !selectedBooking) return;
    
    try {
      setSavingNote(true);
      await axios.post('/api/session-notes', {
        bookingId: selectedBooking._id,
        content: noteContent,
        noteType,
        isPrivate: false // All notes are shared among counselors and admins
      });
      
      setNoteContent('');
      setShowNotesModal(false);
      
      // Refresh client notes if client modal is open
      if (showClientModal && selectedClient) {
        await fetchClientProfile(selectedClient._id);
      }
    } catch (err) {
      alert('Failed to save note: ' + (err.response?.data?.message || 'Unknown error'));
    } finally {
      setSavingNote(false);
    }
  };

  const now = useMemo(() => new Date(), []);
  const splitBookings = useMemo(() => {
    const past = [];
    const upcoming = [];
    (allBookings || []).forEach(b => {
      try {
        const d = new Date(b.date);
        // Approximate using start of timeSlot
        const start = (b.timeSlot || '00:00-00:00').split('-')[0];
        const [h, m] = start.split(':').map(Number);
        d.setHours(h || 0, m || 0, 0, 0);
        if (d < now) past.push(b); else upcoming.push(b);
      } catch {
        upcoming.push(b);
      }
    });
    return { past, upcoming };
  }, [allBookings, now]);

  const uniqueClients = useMemo(() => {
    const map = new Map();
    (allBookings || []).forEach(b => {
      const uid = b.user?._id || b.user?.id;
      if (!uid) return;
      const data = map.get(uid) || { 
        id: uid, 
        name: b.user?.fullName || b.user?.name || 'Client', 
        email: b.user?.email || '', 
        sessions: 0, 
        last: null,
        user: b.user, // Store full user object for profile modal
        mostRecentBooking: b // Store a booking reference for notes
      };
      data.sessions += 1;
      const d = new Date(b.date);
      if (!data.last || d > data.last) {
        data.last = d;
        data.mostRecentBooking = b; // Update to most recent booking
      }
      map.set(uid, data);
    });
    return Array.from(map.values()).sort((a, b) => (b.last?.getTime() || 0) - (a.last?.getTime() || 0));
  }, [allBookings]);

  const exportCsv = () => {
    const rows = [
      ['Date', 'Time', 'Client', 'Email', 'Duration', 'Status']
    ];
    (allBookings || []).forEach(b => {
      rows.push([
        new Date(b.date).toLocaleDateString(),
        b.timeSlot,
        b.user?.fullName || b.user?.name || 'Client',
        b.user?.email || '',
        String(b.duration),
        b.status || ''
      ]);
    });
    const csv = rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sessions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <div className="text-center mb-6">
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            {t('counselorPortalTitle')}
          </h1>
          <p style={{ color: '#64748b' }}>{t('welcomeCounselor')}{user?.preferredName ? `, ${user.preferredName}` : ''}. {t('counselorDashboardDescription')}</p>
        </div>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        {/* Tab Navigation */}
        <div style={{ 
          display: 'flex', 
          gap: '1rem', 
          marginBottom: '2rem',
          borderBottom: '2px solid #E5E7EB'
        }}>
          <button
            onClick={() => setActiveTab('schedule')}
            style={{
              padding: '1rem 2rem',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'schedule' ? '3px solid #7C9885' : 'none',
              color: activeTab === 'schedule' ? '#7C9885' : '#64748b',
              fontWeight: activeTab === 'schedule' ? '600' : '500',
              fontSize: '1rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            📅 {t('myScheduleAndBookings')}
          </button>
          <button
            onClick={() => setActiveTab('availability')}
            style={{
              padding: '1rem 2rem',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'availability' ? '3px solid #7C9885' : 'none',
              color: activeTab === 'availability' ? '#7C9885' : '#64748b',
              fontWeight: activeTab === 'availability' ? '600' : '500',
              fontSize: '1rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            ⚙️ {t('manageAvailabilityTab')}
          </button>
        </div>

        {/* Schedule View */}
        {activeTab === 'schedule' && (
          <>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">{t('upcomingSessions')}</h2>
          </div>

          {isLoading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>{t('loading')}</div>
          ) : splitBookings.upcoming.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
              {t('noSessionsScheduled')}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('date')}</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('time')}</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('client')}</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('duration')}</th>
                    <th style={{ padding: '1rem', textAlign: 'center' }}>{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {splitBookings.upcoming.map(b => {
                    // Format date and time in counselor's timezone
                    const counselorTZ = b.counselorTimeZone || 'Asia/Taipei';
                    const clientTZ = b.clientTimeZone;
                    
                    // Convert UTC times to counselor's timezone
                    const startTime = new Date(b.startAtUtc || b.date);
                    const endTime = new Date(b.endAtUtc || new Date(startTime.getTime() + b.duration * 60000));
                    
                    const displayDate = startTime.toLocaleDateString('en-US', { 
                      timeZone: counselorTZ,
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    });
                    
                    // Format time in counselor's timezone
                    const startTimeStr = startTime.toLocaleTimeString('en-US', {
                      timeZone: counselorTZ,
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false
                    });
                    
                    const endTimeStr = endTime.toLocaleTimeString('en-US', {
                      timeZone: counselorTZ,
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false
                    });
                    
                    const counselorTimeSlot = `${startTimeStr}-${endTimeStr}`;
                    
                    return (
                    <tr key={b._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '1rem' }}>
                        {displayDate}
                        {clientTZ && clientTZ !== counselorTZ && (
                          <div style={{ fontSize: '0.85em', color: '#64748b' }}>
                            Client: {clientTZ.split('/').pop().replace(/_/g, ' ')}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {counselorTimeSlot}
                        <div style={{ fontSize: '0.85em', color: '#64748b' }}>
                          {counselorTZ.split('/').pop().replace(/_/g, ' ')} time
                        </div>
                        {clientTZ && clientTZ !== counselorTZ && (
                          <div style={{ fontSize: '0.85em', color: '#94a3b8', marginTop: '0.25rem' }}>
                            Client time: {b.timeSlot}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '1rem' }}>{b.user?.fullName || b.user?.name || t('client')}</td>
                      <td style={{ padding: '1rem' }}>{b.duration} min</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                          <button
                            onClick={() => openClientProfile(b)}
                            style={{
                              background: '#5C7C6C', color: 'white', border: 'none', padding: '0.5rem 0.75rem',
                              borderRadius: '6px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500'
                            }}
                            title={t('viewClientProfile')}
                          >
                            ✦ {t('profile')}
                          </button>
                          <button
                            onClick={() => openNotesModal(b)}
                            style={{
                              background: '#7C9885', color: 'white', border: 'none', padding: '0.5rem 0.75rem',
                              borderRadius: '6px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500'
                            }}
                            title={t('addSessionNote')}
                          >
                            ✎ {t('note')}
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Past Sessions */}
        <div className="card" style={{ marginTop: '1rem' }}>
          <div className="card-header">
            <h2 className="card-title">{t('pastSessions')}</h2>
          </div>
          {isLoading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>{t('loading')}</div>
          ) : splitBookings.past.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
              {t('noPastSessions')}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('date')}</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('time')}</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('client')}</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('duration')}</th>
                    <th style={{ padding: '1rem', textAlign: 'center' }}>{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {splitBookings.past.map(b => {
                    // Format date and time in counselor's timezone
                    const counselorTZ = b.counselorTimeZone || 'Asia/Taipei';
                    
                    // Convert UTC times to counselor's timezone
                    const startTime = new Date(b.startAtUtc || b.date);
                    const endTime = new Date(b.endAtUtc || new Date(startTime.getTime() + b.duration * 60000));
                    
                    const displayDate = startTime.toLocaleDateString('en-US', { 
                      timeZone: counselorTZ,
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    });
                    
                    // Format time in counselor's timezone
                    const startTimeStr = startTime.toLocaleTimeString('en-US', {
                      timeZone: counselorTZ,
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false
                    });
                    
                    const endTimeStr = endTime.toLocaleTimeString('en-US', {
                      timeZone: counselorTZ,
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false
                    });
                    
                    const counselorTimeSlot = `${startTimeStr}-${endTimeStr}`;
                    
                    return (
                    <tr key={b._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '1rem' }}>
                        {displayDate}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {counselorTimeSlot}
                        <div style={{ fontSize: '0.85em', color: '#64748b' }}>
                          {counselorTZ.split('/').pop().replace(/_/g, ' ')} time
                        </div>
                      </td>
                      <td style={{ padding: '1rem' }}>{b.user?.fullName || b.user?.name || t('client')}</td>
                      <td style={{ padding: '1rem' }}>{b.duration} min</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                          <button
                            onClick={() => openClientProfile(b)}
                            style={{
                              background: '#5C7C6C', color: 'white', border: 'none', padding: '0.5rem 0.75rem',
                              borderRadius: '6px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500'
                            }}
                            title={t('viewClientProfile')}
                          >
                            ✦ {t('profile')}
                          </button>
                          <button
                            onClick={() => openNotesModal(b)}
                            style={{
                              background: '#7C9885', color: 'white', border: 'none', padding: '0.5rem 0.75rem',
                              borderRadius: '6px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500'
                            }}
                            title={t('addSessionNote')}
                          >
                            ✎ {t('note')}
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Clients */}
        <div className="card" style={{ marginTop: '1rem' }}>
          <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="card-title">{t('clients')}</h2>
            <button onClick={exportCsv} style={{ background: '#5C7C6C', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer' }}>{t('exportCSV')}</button>
          </div>
          {uniqueClients.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
              {t('noClientsYet')}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('client')}</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('email')}</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('sessions')}</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>{t('lastSession')}</th>
                    <th style={{ padding: '1rem', textAlign: 'center' }}>{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {uniqueClients.map(c => (
                    <tr key={c.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '1rem' }}>{c.name}</td>
                      <td style={{ padding: '1rem' }}>{c.email}</td>
                      <td style={{ padding: '1rem' }}>{c.sessions}</td>
                      <td style={{ padding: '1rem' }}>{c.last ? c.last.toLocaleDateString() : '-'}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                          <button
                            onClick={() => openClientProfile(c.mostRecentBooking)}
                            style={{
                              background: '#5C7C6C', color: 'white', border: 'none', padding: '0.5rem 0.75rem',
                              borderRadius: '6px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500'
                            }}
                            title={t('viewClientProfile')}
                          >
                            ✦ {t('profile')}
                          </button>
                          <button
                            onClick={() => openNotesModal(c.mostRecentBooking)}
                            style={{
                              background: '#7C9885', color: 'white', border: 'none', padding: '0.5rem 0.75rem',
                              borderRadius: '6px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500'
                            }}
                            title={t('addSessionNote')}
                          >
                            ✎ {t('note')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.total > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem' }}>
            <button
              onClick={() => fetchSchedule(Math.max(1, pagination.current - 1))}
              disabled={pagination.current <= 1}
              style={{ padding: '0.5rem 1rem', border: '1px solid #d1d5db', background: 'white', borderRadius: '6px' }}
            >
              {t('previous')}
            </button>
            <span style={{ color: '#64748b' }}>{t('page')} {pagination.current} {t('of')} {pagination.total}</span>
            <button
              onClick={() => fetchSchedule(Math.min(pagination.total, pagination.current + 1))}
              disabled={pagination.current >= pagination.total}
              style={{ padding: '0.5rem 1rem', border: '1px solid #d1d5db', background: 'white', borderRadius: '6px' }}
            >
              {t('next')}
            </button>
          </div>
        )}

        {/* Client Profile Modal */}
        {showClientModal && selectedClient && (
          <div style={{ 
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
            background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', 
            justifyContent: 'center', zIndex: 1000, padding: '1rem'
          }}>
            <div style={{ 
              background: 'white', borderRadius: '12px', maxWidth: '800px', 
              width: '100%', maxHeight: '90vh', overflow: 'auto', boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
            }}>
              <div style={{ 
                padding: '1.5rem', borderBottom: '2px solid #e5e7eb', 
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: '#7C9885', color: 'white', borderRadius: '12px 12px 0 0'
              }}>
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>{t('clientProfile')}</h2>
                <button 
                  onClick={() => { setShowClientModal(false); setSelectedClient(null); }}
                  style={{ 
                    background: 'none', border: 'none', color: 'white', 
                    fontSize: '1.5rem', cursor: 'pointer' 
                  }}
                >×</button>
              </div>
              
              <div style={{ padding: '1.5rem' }}>
                {/* Client Information */}
                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ color: '#2C3E50', marginBottom: '1rem', fontSize: '1.25rem' }}>{t('personalInformation')}</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <strong style={{ color: '#64748b', fontSize: '0.875rem' }}>{t('fullName')}:</strong>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem' }}>{selectedClient.fullName || '-'}</p>
                    </div>
                    <div>
                      <strong style={{ color: '#64748b', fontSize: '0.875rem' }}>{t('preferredName')}:</strong>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem' }}>{selectedClient.preferredName || '-'}</p>
                    </div>
                    <div>
                      <strong style={{ color: '#64748b', fontSize: '0.875rem' }}>{t('email')}:</strong>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem' }}>{selectedClient.email || '-'}</p>
                    </div>
                    <div>
                      <strong style={{ color: '#64748b', fontSize: '0.875rem' }}>{t('phone')}:</strong>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem' }}>{selectedClient.phoneNumber || '-'}</p>
                    </div>
                    <div>
                      <strong style={{ color: '#64748b', fontSize: '0.875rem' }}>{t('dateOfBirth')}:</strong>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem' }}>
                        {selectedClient.dateOfBirth ? new Date(selectedClient.dateOfBirth).toLocaleDateString() : '-'}
                      </p>
                    </div>
                    <div>
                      <strong style={{ color: '#64748b', fontSize: '0.875rem' }}>{t('gender')}:</strong>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem' }}>{selectedClient.gender || '-'}</p>
                    </div>
                    <div>
                      <strong style={{ color: '#64748b', fontSize: '0.875rem' }}>{t('nationality')}:</strong>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem' }}>{selectedClient.nationality || '-'}</p>
                    </div>
                    <div>
                      <strong style={{ color: '#64748b', fontSize: '0.875rem' }}>{t('location')}:</strong>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem' }}>
                        {[selectedClient.city, selectedClient.country].filter(Boolean).join(', ') || '-'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Session History & Notes */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ color: '#2C3E50', margin: 0, fontSize: '1.25rem' }}>{t('sessionNotesHistory')}</h3>
                    <button
                      onClick={() => openNotesModal(selectedBooking)}
                      style={{
                        background: '#7C9885', color: 'white', border: 'none', 
                        padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer'
                      }}
                    >
                      + {t('addNote')}
                    </button>
                  </div>
                  
                  {loadingNotes ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading notes...</div>
                  ) : clientNotes.length === 0 ? (
                    <div style={{ 
                      textAlign: 'center', padding: '2rem', 
                      background: '#f8f9fa', borderRadius: '8px', color: '#64748b' 
                    }}>
                      No notes recorded yet for this client.
                    </div>
                  ) : (
                    <div style={{ maxHeight: '400px', overflow: 'auto' }}>
                      {clientNotes.map((note, idx) => (
                        <div key={note._id || idx} style={{ 
                          background: '#f8f9fa', padding: '1rem', 
                          borderRadius: '8px', marginBottom: '0.75rem',
                          borderLeft: '4px solid #7C9885'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <span style={{ 
                              fontSize: '0.875rem', color: '#64748b', fontWeight: '600' 
                            }}>
                              {note.booking?.date ? new Date(note.booking.date).toLocaleDateString() : 'N/A'} - 
                              <span style={{ 
                                marginLeft: '0.5rem', padding: '0.125rem 0.5rem', 
                                background: '#7C9885', color: 'white', borderRadius: '4px', fontSize: '0.75rem' 
                              }}>
                                {note.noteType}
                              </span>
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                              {new Date(note.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.938rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                            {note.content}
                          </div>
                          <div style={{ 
                            fontSize: '0.813rem', color: '#64748b', 
                            marginTop: '0.5rem', fontStyle: 'italic' 
                          }}>
                            {t('by')}: {note.counselor?.fullName || 'Unknown'}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Session Note Modal */}
        {showNotesModal && (
          <div style={{ 
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
            background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', 
            justifyContent: 'center', zIndex: 1000, padding: '1rem'
          }}>
            <div style={{ 
              background: 'white', borderRadius: '12px', maxWidth: '600px', 
              width: '100%', boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
            }}>
              <div style={{ 
                padding: '1.5rem', borderBottom: '2px solid #e5e7eb', 
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: '#7C9885', color: 'white', borderRadius: '12px 12px 0 0'
              }}>
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>{t('addSessionNote')}</h2>
                <button 
                  onClick={() => setShowNotesModal(false)}
                  style={{ 
                    background: 'none', border: 'none', color: 'white', 
                    fontSize: '1.5rem', cursor: 'pointer' 
                  }}
                >×</button>
              </div>
              
              <div style={{ padding: '1.5rem' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2C3E50' }}>
                    {t('noteType')}:
                  </label>
                  <select 
                    value={noteType}
                    onChange={(e) => setNoteType(e.target.value)}
                    style={{ 
                      width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', 
                      borderRadius: '6px', fontSize: '1rem' 
                    }}
                  >
                    <option value="pre-session">{t('preSession')}</option>
                    <option value="during-session">{t('duringSession')}</option>
                    <option value="post-session">{t('postSession')}</option>
                    <option value="general">{t('general')}</option>
                  </select>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2C3E50' }}>
                    {t('noteContent')}:
                  </label>
                  <textarea 
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder={t('enterSessionNotes')}
                    rows={8}
                    maxLength={5000}
                    style={{ 
                      width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', 
                      borderRadius: '6px', fontSize: '1rem', resize: 'vertical' 
                    }}
                  />
                  <div style={{ fontSize: '0.813rem', color: '#64748b', marginTop: '0.25rem' }}>
                    {noteContent.length}/5000 {t('characters')}
                  </div>
                  <div style={{ fontSize: '0.813rem', color: '#7C9885', marginTop: '0.5rem', fontStyle: 'italic' }}>
                    {t('sessionNotesOnlyVisible')}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => setShowNotesModal(false)}
                    style={{
                      padding: '0.75rem 1.5rem', border: '1px solid #d1d5db', 
                      background: 'white', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem'
                    }}
                  >
                    {t('cancel')}
                  </button>
                  <button
                    onClick={saveNote}
                    disabled={!noteContent.trim() || savingNote}
                    style={{
                      padding: '0.75rem 1.5rem', background: '#7C9885', color: 'white', 
                      border: 'none', borderRadius: '6px', cursor: noteContent.trim() && !savingNote ? 'pointer' : 'not-allowed',
                      opacity: noteContent.trim() && !savingNote ? 1 : 0.5, fontSize: '1rem'
                    }}
                  >
                    {savingNote ? t('saving') : t('saveNote')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

          </>
        )}

        {/* Availability Management View */}
        {activeTab === 'availability' && (
          <div className="card">
            <AvailabilityManager />
          </div>
        )}

        {/* Quick links for counselors */}
        <div style={{ marginTop: '2rem', textAlign: 'center', color: '#64748b' }}>
          Only counselor tools are available here.
        </div>
      </div>
    </div>
  );
};

export default CounselorPortal;


