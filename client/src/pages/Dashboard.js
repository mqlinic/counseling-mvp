import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

const Dashboard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <div className="text-center mb-6">
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            {t('welcomeBackUser')}, {user?.fullName || user?.name}!
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
            {t('manageJourney')}
          </p>
        </div>

        <div className="grid grid-2">
          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">{t('quickActions')}</h2>
            </div>
            <div className="d-flex flex-column" style={{ gap: '1rem' }}>
              <Link 
                to="/counselors" 
                className="btn btn-primary"
                style={{
                  background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '12px',
                  fontWeight: '600',
                  fontSize: '1rem',
                  textDecoration: 'none',
                  display: 'block',
                  textAlign: 'center',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(124, 152, 133, 0.3)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(124, 152, 133, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(124, 152, 133, 0.3)';
                }}
              >
                {t('findCounselor')}
              </Link>
              <Link 
                to="/my-bookings" 
                className="btn btn-outline"
                style={{
                  background: 'transparent',
                  color: '#7C9885',
                  border: '2px solid #7C9885',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '12px',
                  fontWeight: '600',
                  fontSize: '1rem',
                  textDecoration: 'none',
                  display: 'block',
                  textAlign: 'center',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#7C9885';
                  e.target.style.color = 'white';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'transparent';
                  e.target.style.color = '#7C9885';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                {t('viewMyBookings')}
              </Link>
            </div>
          </div>

          {/* Profile Information */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">{t('profileInformation')}</h2>
            </div>
            <div>
              <div style={{ marginBottom: '1rem' }}>
                <strong>{t('name')}:</strong> {user?.fullName || user?.name}
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <strong>{t('email')}:</strong> {user?.email}
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <strong>{t('phone')}:</strong> {user?.phoneNumber || user?.phone}
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <strong>{t('memberSince')}:</strong> {new Date(user?.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card mt-6">
          <div className="card-header">
            <h2 className="card-title">{t('recentActivity')}</h2>
          </div>
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
              {t('noRecentActivity')}
            </p>
            <Link 
              to="/counselors" 
              className="btn btn-primary"
              style={{
                background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                color: 'white',
                border: 'none',
                padding: '0.75rem 2rem',
                borderRadius: '12px',
                fontWeight: '600',
                fontSize: '1rem',
                textDecoration: 'none',
                display: 'inline-block',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(124, 152, 133, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(124, 152, 133, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 15px rgba(124, 152, 133, 0.3)';
              }}
            >
              {t('bookYourFirstSession')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 