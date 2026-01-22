import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const CounselorLogin = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/counselor', { replace: true, state: { from: location } });
    }
  }, [isAuthenticated, navigate, location]);

  return (
    <div style={{
      minHeight: '60vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{ textAlign: 'center', color: '#64748b' }}>
        <h1 style={{ color: '#2C3E50' }}>Counselor Portal</h1>
        <p>Please sign in from the main Login page. Approved counselors will be redirected here automatically.</p>
      </div>
    </div>
  );
};

export default CounselorLogin;



