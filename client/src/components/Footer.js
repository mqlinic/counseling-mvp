import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer style={{
      background: '#1f2937',
      color: 'white',
      padding: '3rem 0 1rem',
      marginTop: 'auto'
    }}>
      <div className="container">
        <div className="grid grid-4">
          <div>
            <h3 style={{ marginBottom: '1rem', color: '#667eea' }}>MQlinic</h3>
            <p style={{ color: '#9ca3af', lineHeight: '1.6' }}>
              Professional mental health counseling services. 
              Connect with licensed counselors online for personalized support.
            </p>
          </div>
          
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Services</h4>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              <li style={{ marginBottom: '0.5rem' }}>
                <Link to="/counselors" style={{ color: '#9ca3af', textDecoration: 'none' }}>
                  Find Counselors
                </Link>
              </li>
              <li style={{ marginBottom: '0.5rem' }}>
                <Link to="/" style={{ color: '#9ca3af', textDecoration: 'none' }}>
                  Online Therapy
                </Link>
              </li>
              <li style={{ marginBottom: '0.5rem' }}>
                <Link to="/" style={{ color: '#9ca3af', textDecoration: 'none' }}>
                  Mental Health Resources
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Support</h4>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              <li style={{ marginBottom: '0.5rem' }}>
                <Link to="/" style={{ color: '#9ca3af', textDecoration: 'none' }}>
                  Help Center
                </Link>
              </li>
              <li style={{ marginBottom: '0.5rem' }}>
                <Link to="/" style={{ color: '#9ca3af', textDecoration: 'none' }}>
                  Contact Us
                </Link>
              </li>
              <li style={{ marginBottom: '0.5rem' }}>
                <Link to="/" style={{ color: '#9ca3af', textDecoration: 'none' }}>
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Company</h4>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              <li style={{ marginBottom: '0.5rem' }}>
                <Link to="/" style={{ color: '#9ca3af', textDecoration: 'none' }}>
                  About Us
                </Link>
              </li>
              <li style={{ marginBottom: '0.5rem' }}>
                <Link to="/" style={{ color: '#9ca3af', textDecoration: 'none' }}>
                  Careers
                </Link>
              </li>
              <li style={{ marginBottom: '0.5rem' }}>
                <Link to="/" style={{ color: '#9ca3af', textDecoration: 'none' }}>
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        <div style={{
          borderTop: '1px solid #374151',
          marginTop: '2rem',
          paddingTop: '1rem',
          textAlign: 'center',
          color: '#9ca3af'
        }}>
          <p>&copy; 2024 MQlinic. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 