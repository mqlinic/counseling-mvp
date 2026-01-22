import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { toast } from 'react-toastify';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { countries, getCitiesForCountry } from '../data/locations';

const Register = () => {
  const navigate = useNavigate();
  const { register, loginWithGoogle, updateProfile, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: '',
    preferredName: '',
    dateOfBirth: null,
    gender: '',
    customGender: '',
    nationality: '',
    phoneNumber: '',
    email: '',
    country: '',
    city: '',
    address: '',
    postcode: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [gdprConsent, setGdprConsent] = useState(false);
  const [informedConsent, setInformedConsent] = useState(false);
  const [showConsentDetails, setShowConsentDetails] = useState(false);
  const [googleData, setGoogleData] = useState(null);

  const handleGoogleCallback = async (response) => {
    try {
      const payload = JSON.parse(atob(response.credential.split('.')[1]));
      
      // Pre-fill form with Google data instead of bypassing registration
      const defaultDateOfBirth = new Date();
      defaultDateOfBirth.setFullYear(defaultDateOfBirth.getFullYear() - 25); // Default to 25 years old
      
      setFormData(prev => ({
        ...prev,
        fullName: payload.name || '',
        preferredName: payload.name || '',
        email: payload.email || '',
        dateOfBirth: defaultDateOfBirth
      }));
      
      // Store Google data for later use in registration
      setGoogleData({
        googleId: payload.sub,
        email: payload.email,
        name: payload.name,
        imageUrl: payload.picture
      });
      
      // Show success message and scroll to form
      toast.success('Google account connected! Please complete your registration below.');
      
      // Scroll to the form section
      setTimeout(() => {
        const formElement = document.querySelector('form');
        if (formElement) {
          formElement.scrollIntoView({ behavior: 'smooth' });
        }
      }, 500);
      
    } catch (error) {
      setErrors({ 
        general: 'Google sign-in failed. Please try again.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize Google Sign-in when component mounts
  useEffect(() => {
    const initializeGoogle = () => {
      const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
      
      if (!clientId || clientId === 'your-google-client-id-here') {
        console.log('Google Client ID not configured');
        return;
      }

      // Load Google Identity Services if not already loaded
      if (!window.google) {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
        
        script.onload = () => {
          renderGoogleButton();
        };
      } else {
        renderGoogleButton();
      }
    };

    const renderGoogleButton = () => {
      if (!window.google || !document.getElementById('google-signin-button-register')) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID,
        callback: handleGoogleCallback,
        auto_select: false,
        cancel_on_tap_outside: true
      });
      
      window.google.accounts.id.renderButton(
        document.getElementById('google-signin-button-register'),
        {
          theme: 'outline',
          size: 'large',
          width: '100%',
          text: 'continue_with',
          shape: 'rectangular'
        }
      );
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(initializeGoogle, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      // If country changes, reset city selection
      if (name === 'country') {
        return {
          ...prev,
          [name]: value,
          city: '' // Reset city when country changes
        };
      }
      return {
        ...prev,
        [name]: value
      };
    });
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      dateOfBirth: date
    }));
    if (errors.dateOfBirth) {
      setErrors(prev => ({
        ...prev,
        dateOfBirth: ''
      }));
    }
  };

  const handleGenderChange = (e) => {
    const { value } = e.target;
    setFormData(prev => ({
      ...prev,
      gender: value,
      customGender: value === 'other' ? prev.customGender : ''
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    console.log('Validating form with data:', formData);
    console.log('Google data:', googleData);
    console.log('Consent states:', { gdprConsent, informedConsent });

    if (!formData.fullName.trim()) newErrors.fullName = t('fullNameRequired');
    if (!formData.dateOfBirth) newErrors.dateOfBirth = t('dateOfBirthRequired');
    if (!formData.email.trim()) newErrors.email = t('emailRequired');
    if (!formData.gender) newErrors.gender = t('genderRequired');
    if (!formData.nationality) newErrors.nationality = t('nationalityRequired');
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = t('phoneNumberRequired');
    if (!formData.country.trim()) newErrors.country = t('countryRequired');
    if (!formData.city.trim()) newErrors.city = t('cityRequired');
    
    // Only validate password if not using Google sign-in
    if (!googleData) {
      if (!formData.password) newErrors.password = t('passwordRequired');
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = t('passwordsDontMatch');
      if (formData.password && formData.password.length < 8) newErrors.password = t('passwordMinLength');
    }
    
    if (!gdprConsent) newErrors.gdprConsent = t('gdprConsentRequired');
    if (!informedConsent) newErrors.informedConsent = t('informedConsentRequired');
    if (formData.gender === 'other' && !formData.customGender.trim()) newErrors.customGender = t('specifyGenderRequired');

    // Age validation (must be 18+)
    if (formData.dateOfBirth) {
      const today = new Date();
      const age = today.getFullYear() - formData.dateOfBirth.getFullYear();
      const monthDiff = today.getMonth() - formData.dateOfBirth.getMonth();
      if (age < 18 || (age === 18 && monthDiff < 0)) {
        newErrors.dateOfBirth = t('ageValidation');
      }
    }

    console.log('Validation errors found:', newErrors);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Form submitted, validating...');
    
    if (!validateForm()) {
      console.log('Validation failed, errors:', errors);
      return;
    }
    
    console.log('Validation passed, submitting...');

    setIsLoading(true);
    try {
      const finalGender = formData.gender === 'other' ? formData.customGender : formData.gender;
      
      // Build payload explicitly to avoid sending empty password fields
      const registrationData = {
        fullName: formData.fullName,
        preferredName: formData.preferredName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        nationality: formData.nationality,
        country: formData.country,
        city: formData.city,
        gender: finalGender,
        dateOfBirth: formData.dateOfBirth.toISOString(),
        gdprConsent: true,
        informedConsent: true
      };

      // Only send password when user is not using Google and actually provided one
      if (!googleData && formData.password) {
        registrationData.password = formData.password;
      }
      
      // Add Google data if user signed in with Google
      if (googleData) {
        registrationData.googleId = googleData.googleId;
        registrationData.googleEmail = googleData.email;
        registrationData.profileImage = googleData.imageUrl;
      }
      
      let result;
      // Only use updateProfile if user is already fully authenticated (not just Google pre-fill)
      // For Google sign-in that just pre-filled the form, we still need to register
      if (isAuthenticated && !googleData) {
        result = await updateProfile(registrationData);
      } else {
        // For new registrations (with or without Google data)
        result = await register(registrationData);
      }
      console.log('Registration/Profile result:', result);

      if (result.success) {
        const pending = localStorage.getItem('pendingBooking');
        if (pending) {
          navigate('/booking', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      } else {
        setErrors({ submit: result.error });
      }
    } catch (error) {
      setErrors({ submit: error.message });
    } finally {
      setIsLoading(false);
    }
  };


  // Get available cities based on selected country
  const availableCities = formData.country ? getCitiesForCountry(formData.country) : [];

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #FAF9F6 0%, #F5F3F0 100%)',
      display: 'flex', 
      alignItems: 'flex-start', 
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 20px 40px rgba(44, 62, 80, 0.1)',
        border: '1px solid rgba(124, 152, 133, 0.2)',
        maxWidth: '600px',
        width: '100%',
        position: 'relative'
      }}>
        <div style={{
          textAlign: 'center',
          marginBottom: '30px'
        }}>
          <h1 style={{
            color: '#2C3E50',
            fontSize: '28px',
            fontWeight: '600',
            margin: '0 0 8px 0',
            fontFamily: 'Inter, sans-serif'
          }}>
            {t('createAccount')}
          </h1>
          <p style={{
            color: '#7C9885',
            fontSize: '16px',
            margin: '0',
            fontWeight: '400'
          }}>
            {t('joinMQlinic')}
            </p>
          </div>

        {/* Google Sign-in Button */}
        <div 
          id="google-signin-button-register"
          style={{ marginBottom: '20px' }}
        />

        {/* Google Account Connected Status */}
        {googleData && (
          <div style={{
            background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
            color: 'white',
            padding: '1rem',
            borderRadius: '12px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            boxShadow: '0 4px 12px rgba(124, 152, 133, 0.3)'
          }}>
            <span style={{ fontSize: '1.2rem' }}>✅</span>
            <div>
              <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                Google Account Connected
              </div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                {googleData.email}
              </div>
            </div>
          </div>
        )}

        {/* Scroll Indicator */}
        <div style={{
          textAlign: 'center',
          marginBottom: '20px',
          color: '#7C9885',
          fontSize: '0.9rem',
          background: 'rgba(124, 152, 133, 0.1)',
          padding: '0.75rem',
          borderRadius: '8px',
          border: '1px solid rgba(124, 152, 133, 0.2)'
        }}>
          📝 Please scroll up to complete all required fields
        </div>

        {/* Divider */}
        <div style={{
          textAlign: 'center',
          marginBottom: '20px',
          position: 'relative'
        }}>
          <div style={{
            height: '1px',
            background: 'rgba(124, 152, 133, 0.3)',
            width: '100%',
            position: 'absolute',
            top: '50%'
          }} />
          <span style={{
            background: 'rgba(255, 255, 255, 0.95)',
            padding: '0 16px',
            color: '#7C9885',
            fontSize: '14px',
            fontWeight: '500'
          }}>
            {t('or')}
          </span>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Personal Information */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ 
                color: '#2C3E50', 
                marginBottom: '1rem', 
                borderBottom: '2px solid #7C9885', 
                paddingBottom: '0.5rem',
                fontSize: '18px',
                fontWeight: '600',
                fontFamily: 'Inter, sans-serif'
              }}>
                {t('personalInformation')}
              </h3>
              
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">{t('fullLegalName')}</label>
                  <input
                    type="text"
                    name="fullName"
                    className={`form-input ${errors.fullName ? 'error' : ''}`}
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder={t('enterFullName')}
                  />
                  {errors.fullName && <div className="form-error">{errors.fullName}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">{t('preferredName')}</label>
                  <input
                    type="text"
                    name="preferredName"
                    className="form-input"
                    value={formData.preferredName}
                    onChange={handleInputChange}
                    placeholder={t('whatShouldWeCallYou')}
                  />
                </div>
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">{t('dateOfBirth')}</label>
                  <DatePicker
                    selected={formData.dateOfBirth}
                    onChange={handleDateChange}
                    className={`form-input ${errors.dateOfBirth ? 'error' : ''}`}
                    placeholderText="MM/DD/YYYY"
                    dateFormat="MM/dd/yyyy"
                    showYearDropdown
                    scrollableYearDropdown
                    yearDropdownItemNumber={100}
                    maxDate={new Date()}
                  />
                  {googleData && (
                    <div style={{ 
                      fontSize: '0.8rem', 
                      color: '#7C9885', 
                      marginTop: '0.25rem' 
                    }}>
                      {t('pleaseUpdateDateOfBirth')}
                    </div>
                  )}
                  {errors.dateOfBirth && <div className="form-error">{errors.dateOfBirth}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">{t('gender')}</label>
                  <select
                    name="gender"
                    className={`form-input ${errors.gender ? 'error' : ''}`}
                    value={formData.gender}
                    onChange={handleGenderChange}
                  >
                    <option value="">{t('selectGender')}</option>
                    <option value="male">{t('male')}</option>
                    <option value="female">{t('female')}</option>
                    <option value="non-binary">{t('nonBinary')}</option>
                    <option value="other">{t('other')}</option>
                  </select>
                  {errors.gender && <div className="form-error">{errors.gender}</div>}
                </div>
              </div>

              {formData.gender === 'other' && (
                <div className="form-group">
                  <label className="form-label">{t('specifyGender')}</label>
                  <input
                    type="text"
                    name="customGender"
                    className={`form-input ${errors.customGender ? 'error' : ''}`}
                    value={formData.customGender}
                    onChange={handleInputChange}
                    placeholder={t('specifyGender')}
                  />
                  {errors.customGender && <div className="form-error">{errors.customGender}</div>}
                </div>
              )}
            </div>

            {/* Location & Nationality */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ 
                color: '#2C3E50', 
                marginBottom: '1rem', 
                borderBottom: '2px solid #7C9885', 
                paddingBottom: '0.5rem',
                fontSize: '18px',
                fontWeight: '600',
                fontFamily: 'Inter, sans-serif'
              }}>
                {t('locationNationality')}
              </h3>
              
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">{t('nationality')}</label>
                  <select
                    name="nationality"
                    className={`form-input ${errors.nationality ? 'error' : ''}`}
                    value={formData.nationality}
                    onChange={handleInputChange}
                  >
                    <option value="">{t('selectNationality')}</option>
                    {countries.map(country => (
                      <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                  {errors.nationality && <div className="form-error">{errors.nationality}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">{t('country')}</label>
                  <select
                    name="country"
                    className={`form-input ${errors.country ? 'error' : ''}`}
                    value={formData.country}
                    onChange={handleInputChange}
                  >
                    <option value="">{t('selectCountry')}</option>
                    {countries.map(country => (
                      <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                  {errors.country && <div className="form-error">{errors.country}</div>}
                </div>
              </div>

            <div className="form-group">
                <label className="form-label">{t('city')}</label>
              <select
                  name="city"
                  className={`form-input ${errors.city ? 'error' : ''}`}
                  value={formData.city}
                  onChange={handleInputChange}
                  disabled={!formData.country}
                  style={{
                    backgroundColor: formData.country ? 'white' : '#f3f4f6',
                    cursor: formData.country ? 'pointer' : 'not-allowed'
                  }}
                >
                  <option value="">
                    {formData.country 
                      ? (t('selectCity') || 'Select City') 
                      : (t('selectCountryFirst') || 'Select a country first')}
                  </option>
                  {availableCities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
                {errors.city && <div className="form-error">{errors.city}</div>}
              </div>
            </div>

              <div className="form-group">
                <label className="form-label">{t('address') || 'Address'}</label>
                <input
                  type="text"
                  name="address"
                  className={`form-input ${errors.address ? 'error' : ''}`}
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder={t('enterAddress') || 'Street address, building, apartment'}
                />
                {errors.address && <div className="form-error">{errors.address}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">{t('postcode') || 'Postcode / ZIP Code'}</label>
                <input
                  type="text"
                  name="postcode"
                  className={`form-input ${errors.postcode ? 'error' : ''}`}
                  value={formData.postcode}
                  onChange={handleInputChange}
                  placeholder={t('enterPostcode') || 'Postal code'}
                />
                {errors.postcode && <div className="form-error">{errors.postcode}</div>}
              </div>

            {/* Contact Information */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ 
                color: '#2C3E50', 
                marginBottom: '1rem', 
                borderBottom: '2px solid #7C9885', 
                paddingBottom: '0.5rem',
                fontSize: '18px',
                fontWeight: '600',
                fontFamily: 'Inter, sans-serif'
              }}>
                {t('contactInformation')}
              </h3>
              
              <div className="grid grid-2">
            <div className="form-group">
                  <label className="form-label">{t('emailAddress')}</label>
              <input
                type="email"
                name="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                value={formData.email}
                    onChange={handleInputChange}
                    placeholder={t('enterEmail')}
              />
              {errors.email && <div className="form-error">{errors.email}</div>}
                  <small style={{ color: '#64748b', marginTop: '4px', display: 'block' }}>
                    Important: Google Meet links will be sent to this email
                  </small>
            </div>

            <div className="form-group">
                  <label className="form-label">{t('phoneNumber')}</label>
              <input
                type="tel"
                    name="phoneNumber"
                    className={`form-input ${errors.phoneNumber ? 'error' : ''}`}
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    placeholder={t('enterPhone')}
                  />
                  {errors.phoneNumber && <div className="form-error">{errors.phoneNumber}</div>}
                </div>
              </div>
            </div>

            {/* Security - Only show if not using Google sign-in */}
            {!googleData && (
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ 
                  color: '#2C3E50', 
                  marginBottom: '1rem', 
                  borderBottom: '2px solid #7C9885', 
                  paddingBottom: '0.5rem',
                  fontSize: '18px',
                  fontWeight: '600',
                  fontFamily: 'Inter, sans-serif'
                }}>
                  {t('security')}
                </h3>
                
                <div className="grid grid-2">
            <div className="form-group">
                    <label className="form-label">{t('password')}</label>
              <input
                type="password"
                name="password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                value={formData.password}
                      onChange={handleInputChange}
                      placeholder={t('createPassword')}
              />
              {errors.password && <div className="form-error">{errors.password}</div>}
            </div>

            <div className="form-group">
                    <label className="form-label">{t('confirmPassword')}</label>
              <input
                type="password"
                name="confirmPassword"
                className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder={t('confirmPassword')}
              />
              {errors.confirmPassword && <div className="form-error">{errors.confirmPassword}</div>}
                  </div>
                </div>
              </div>
            )}

            {/* Google Sign-in Security Notice */}
            {googleData && (
              <div style={{ 
                marginBottom: '2rem',
                background: 'rgba(124, 152, 133, 0.1)',
                border: '1px solid rgba(124, 152, 133, 0.2)',
                borderRadius: '12px',
                padding: '1.5rem'
              }}>
                <h3 style={{ 
                  color: '#2C3E50', 
                  marginBottom: '0.5rem',
                  fontSize: '18px',
                  fontWeight: '600',
                  fontFamily: 'Inter, sans-serif'
                }}>
                  🔐 {t('security')}
                </h3>
                <p style={{ 
                  color: '#7C9885', 
                  fontSize: '14px',
                  margin: 0,
                  lineHeight: '1.5'
                }}>
                  {t('googleSecurityNotice')}
                </p>
              </div>
            )}

            {/* Consent & Legal */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ 
                color: '#2C3E50', 
                marginBottom: '1rem', 
                borderBottom: '2px solid #7C9885', 
                paddingBottom: '0.5rem',
                fontSize: '18px',
                fontWeight: '600',
                fontFamily: 'Inter, sans-serif'
              }}>
                {t('consentLegal')}
              </h3>

              {/* GDPR Consent */}
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={gdprConsent}
                    onChange={(e) => setGdprConsent(e.target.checked)}
                    style={{ marginTop: '4px' }}
                  />
                  <div>
                    <span style={{ fontWeight: '500' }}>{t('gdprConsent')}</span>
                    <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
                      {t('gdprText')}
                      <button
                        type="button"
                        onClick={() => setShowConsentDetails(!showConsentDetails)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#7C9885',
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          padding: 0,
                          margin: '0 4px'
                        }}
                      >
                        {t('privacyPolicy')}
                      </button>
                      {t('gdprRequirements')}
                    </p>
                  </div>
                </label>
                {errors.gdprConsent && <div className="form-error">{errors.gdprConsent}</div>}
              </div>

              {/* Informed Consent */}
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={informedConsent}
                    onChange={(e) => setInformedConsent(e.target.checked)}
                    style={{ marginTop: '4px' }}
                  />
                  <div>
                    <span style={{ fontWeight: '500' }}>{t('informedConsent')}</span>
                    <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
                      {t('informedText')}
                    </p>
                  </div>
                </label>
                {errors.informedConsent && <div className="form-error">{errors.informedConsent}</div>}
              </div>

              {/* Consent Details Modal */}
              {showConsentDetails && (
                <div style={{
                  background: '#f8fafc',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '1rem',
                  marginTop: '1rem'
                }}>
                  <h4 style={{ marginBottom: '0.5rem' }}>{t('privacyPolicyTitle')}</h4>
                  <ul style={{ fontSize: '14px', color: '#64748b', paddingLeft: '1rem' }}>
                    <li>{t('privacyPoint1')}</li>
                    <li>{t('privacyPoint2')}</li>
                    <li>{t('privacyPoint3')}</li>
                    <li>{t('privacyPoint4')}</li>
                    <li>{t('privacyPoint5')}</li>
                    <li>{t('privacyPoint6')}</li>
                  </ul>
                </div>
              )}
            </div>

            {errors.submit && (
              <div className="form-error" style={{ textAlign: 'center', marginBottom: '1rem' }}>
                {errors.submit}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '16px',
                background: isLoading 
                  ? 'linear-gradient(135deg, #A8B5A0 0%, #9BA896 100%)'
                  : 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                fontFamily: 'Inter, sans-serif',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(124, 152, 133, 0.3)',
                marginBottom: '20px'
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.target.style.background = 'linear-gradient(135deg, #6B8A7A 0%, #9BA896 100%)';
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 16px rgba(124, 152, 133, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.target.style.background = 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(124, 152, 133, 0.3)';
                }
              }}
            >
              {isLoading ? t('creatingAccount') : t('createAccount')}
            </button>
          </form>

        <div style={{
          textAlign: 'center',
          paddingTop: '20px',
          borderTop: '1px solid rgba(124, 152, 133, 0.2)'
        }}>
          <p style={{
            color: '#7C9885',
            fontSize: '14px',
            margin: '0 0 12px 0'
          }}>
            {t('alreadyHaveAccount')}
          </p>
          <Link to="/login" style={{ 
            color: '#7C9885', 
            textDecoration: 'none',
            fontSize: '16px',
            fontWeight: '600',
            transition: 'color 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.color = '#6B8A7A';
          }}
          onMouseLeave={(e) => {
            e.target.style.color = '#7C9885';
          }}>
            {t('signInHere')}
              </Link>
        </div>
      </div>
    </div>
  );
};

export default Register; 