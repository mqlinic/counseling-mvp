import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLanguage } from '../contexts/LanguageContext';

const AvailabilityManager = () => {
  const { t, language } = useLanguage();
  const [availability, setAvailability] = useState({});
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Standard time slots (counselor can add these to any date)
  const standardSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', 
    '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'
  ];

  // Fetch availability from database
  useEffect(() => {
    fetchAvailability();
  }, []);

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/availability/my-availability');
      setAvailability(response.data.availability || {});
    } catch (error) {
      console.error('Error fetching availability:', error);
      setMessage({ type: 'error', text: t('failedToLoadAvailability') });
    } finally {
      setLoading(false);
    }
  };

  const saveAvailability = async () => {
    try {
      setSaving(true);
      await axios.post('/api/availability/set-availability', { availability });
      setMessage({ type: 'success', text: t('availabilitySavedSuccess') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Error saving availability:', error);
      setMessage({ type: 'error', text: t('failedToSaveAvailability') });
    } finally {
      setSaving(false);
    }
  };

  const toggleSlot = (date, slot) => {
    const dateStr = date.toISOString().split('T')[0];
    const currentSlots = availability[dateStr] || [];
    
    let newSlots;
    if (currentSlots.includes(slot)) {
      // Remove slot
      newSlots = currentSlots.filter(s => s !== slot);
    } else {
      // Add slot
      newSlots = [...currentSlots, slot].sort();
    }

    setAvailability({
      ...availability,
      [dateStr]: newSlots
    });
  };

  const selectDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    setSelectedDate(date);
    setSelectedSlots(availability[dateStr] || []);
  };

  const addAllSlotsToDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    setAvailability({
      ...availability,
      [dateStr]: [...standardSlots]
    });
  };

  const clearDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    const { [dateStr]: removed, ...rest } = availability;
    setAvailability(rest);
  };

  // Generate calendar days for current month view
  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  // Get locale for date formatting
  const locale = language === 'zh-CN' ? 'zh-CN' : language === 'zh-TW' ? 'zh-TW' : 'en-US';
  const monthName = currentMonth.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  const calendarDays = generateCalendarDays();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>{t('loadingAvailability')}</div>;
  }

  return (
    <div style={{ padding: '1rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2C3E50', marginBottom: '0.5rem' }}>
          {t('manageAvailability')}
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
          {t('availabilityDescription')}
        </p>
      </div>

      {/* Message Display */}
      {message.text && (
        <div style={{
          padding: '1rem',
          marginBottom: '1rem',
          borderRadius: '8px',
          background: message.type === 'success' ? '#D4F4DD' : '#FEE2E2',
          color: message.type === 'success' ? '#166534' : '#991B1B',
          border: `2px solid ${message.type === 'success' ? '#4CAF50' : '#EF4444'}`
        }}>
          {message.text}
        </div>
      )}

      {/* Calendar Navigation */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1rem',
        padding: '1rem',
        background: '#F8F9FA',
        borderRadius: '8px'
      }}>
        <button
          onClick={goToPreviousMonth}
          style={{
            padding: '0.5rem 1rem',
            background: '#7C9885',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          {t('previousMonth')}
        </button>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#2C3E50' }}>
          {monthName}
        </h3>
        <button
          onClick={goToNextMonth}
          style={{
            padding: '0.5rem 1rem',
            background: '#7C9885',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          {t('nextMonth')}
        </button>
      </div>

      {/* Calendar Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: '0.5rem',
        marginBottom: '1.5rem'
      }}>
        {/* Day headers */}
        {[t('sunday'), t('monday'), t('tuesday'), t('wednesday'), t('thursday'), t('friday'), t('saturday')].map((day, index) => (
          <div key={index} style={{
            padding: '0.5rem',
            textAlign: 'center',
            fontWeight: '600',
            color: '#7C9885',
            fontSize: '0.875rem'
          }}>
            {day}
          </div>
        ))}

        {/* Calendar days */}
        {calendarDays.map((date, index) => {
          if (!date) {
            return <div key={`empty-${index}`} />;
          }

          const dateStr = date.toISOString().split('T')[0];
          const slots = availability[dateStr] || [];
          const hasSlots = slots.length > 0;
          const isPast = date < today;
          const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();

          return (
            <div
              key={dateStr}
              onClick={() => !isPast && selectDate(date)}
              style={{
                padding: '0.75rem',
                border: isSelected ? '2px solid #7C9885' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: isPast ? 'not-allowed' : 'pointer',
                background: isPast ? '#F5F5F5' : hasSlots ? '#D4F4DD' : 'white',
                textAlign: 'center',
                position: 'relative',
                opacity: isPast ? 0.5 : 1,
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ fontWeight: isSelected ? '700' : '500', color: '#2C3E50' }}>
                {date.getDate()}
              </div>
              {hasSlots && !isPast && (
                <div style={{ fontSize: '0.7rem', color: '#166534', marginTop: '0.25rem' }}>
                  {slots.length} {t('slots')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Time Slot Editor */}
      {selectedDate && (
        <div style={{
          padding: '1.5rem',
          background: '#F8F9FA',
          borderRadius: '12px',
          border: '2px solid #7C9885'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#2C3E50' }}>
              {selectedDate.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => addAllSlotsToDate(selectedDate)}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#5C7C6C',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.875rem'
                }}
              >
                {t('addAll')}
              </button>
              <button
                onClick={() => clearDate(selectedDate)}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#EF4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.875rem'
                }}
              >
                {t('clearAll')}
              </button>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
            gap: '0.5rem'
          }}>
            {standardSlots.map(slot => {
              const dateStr = selectedDate.toISOString().split('T')[0];
              const isActive = (availability[dateStr] || []).includes(slot);

              return (
                <button
                  key={slot}
                  onClick={() => toggleSlot(selectedDate, slot)}
                  style={{
                    padding: '0.75rem',
                    background: isActive ? '#7C9885' : 'white',
                    color: isActive ? 'white' : '#2C3E50',
                    border: isActive ? '2px solid #7C9885' : '2px solid #E5E7EB',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: isActive ? '600' : '500',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Save Button */}
      <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
        <button
          onClick={saveAvailability}
          disabled={saving}
          style={{
            padding: '1rem 2rem',
            background: '#7C9885',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: saving ? 'not-allowed' : 'pointer',
            fontWeight: '600',
            fontSize: '1rem',
            opacity: saving ? 0.6 : 1
          }}
        >
          {saving ? t('saving') : t('saveAvailability')}
        </button>
      </div>
    </div>
  );
};

export default AvailabilityManager;

