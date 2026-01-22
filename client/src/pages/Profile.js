import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { countries, getCitiesForCountry } from '../data/locations';

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const { t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const [profileData, setProfileData] = useState({
    fullName: '',
    preferredName: '',
    email: '',
    phoneNumber: '',
    nationality: '',
    country: '',
    city: '',
    address: '',
    postcode: '',
    gender: '',
    dateOfBirth: ''
  });

  // Get available cities based on selected country
  const availableCities = profileData.country ? getCitiesForCountry(profileData.country) : [];

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        fullName: user.fullName || '',
        preferredName: user.preferredName || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        nationality: user.nationality || '',
        country: user.country || '',
        city: user.city || '',
        address: user.address || '',
        postcode: user.postcode || '',
        gender: user.gender || '',
        dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : ''
      });
    }
  }, [user]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => {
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
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateProfile = () => {
    const newErrors = {};
    
    if (!profileData.fullName.trim()) {
      newErrors.fullName = t('fullNameRequired');
    }
    
    if (!profileData.email.trim()) {
      newErrors.email = t('emailRequired');
    } else if (!/\S+@\S+\.\S+/.test(profileData.email)) {
      newErrors.email = t('emailInvalid');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePassword = () => {
    const newErrors = {};
    
    if (!passwordData.currentPassword) {
      newErrors.currentPassword = t('currentPasswordRequired');
    }
    
    if (!passwordData.newPassword) {
      newErrors.newPassword = t('newPasswordRequired');
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = t('passwordMinLengthValidation');
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = t('passwordsDoNotMatch');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateProfile()) return;
    
    setIsLoading(true);
    try {
      const result = await updateProfile(profileData);
      if (result.success) {
        setIsEditing(false);
        setErrors({});
      }
    } catch (error) {
      setErrors({ submit: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (!validatePassword()) return;
    
    setIsLoading(true);
    try {
      const result = await changePassword(passwordData.currentPassword, passwordData.newPassword);
      if (result.success) {
        setIsChangingPassword(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setErrors({});
      }
    } catch (error) {
      setErrors({ password: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <div className="text-center mb-6">
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            {t('myProfile')}
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
            {t('manageAccountInfo')}
          </p>
        </div>

        <div className="grid grid-2" style={{ gap: '2rem' }}>
          {/* Profile Information */}
          <div className="card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="card-title">{t('profileInformation')}</h2>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn btn-outline"
                  style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                >
                  {t('editProfile')}
                </button>
              )}
            </div>
            
            {isEditing ? (
              <form onSubmit={handleProfileSubmit} style={{ padding: '1.5rem' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('fullName')} *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={profileData.fullName}
                    onChange={handleProfileChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                  {errors.fullName && (
                    <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('preferredName')}
                  </label>
                  <input
                    type="text"
                    name="preferredName"
                    value={profileData.preferredName}
                    onChange={handleProfileChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('email')} *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={profileData.email}
                    onChange={handleProfileChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                  {errors.email && (
                    <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      {errors.email}
                    </p>
                  )}
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('phoneNumber')}
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={profileData.phoneNumber}
                    onChange={handleProfileChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('dateOfBirth')}
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={profileData.dateOfBirth}
                    onChange={handleProfileChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('gender')}
                  </label>
                  <select
                    name="gender"
                    value={profileData.gender}
                    onChange={handleProfileChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      backgroundColor: 'white'
                    }}
                  >
                    <option value="">{t('selectGender') || 'Select gender'}</option>
                    <option value="male">{t('male') || 'Male'}</option>
                    <option value="female">{t('female') || 'Female'}</option>
                    <option value="non-binary">{t('nonBinary') || 'Non-binary'}</option>
                    <option value="prefer-not-to-say">{t('preferNotToSay') || 'Prefer not to say'}</option>
                  </select>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('nationality')}
                  </label>
                  <select
                    name="nationality"
                    value={profileData.nationality}
                    onChange={handleProfileChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      backgroundColor: 'white'
                    }}
                  >
                    <option value="">{t('selectNationality') || 'Select nationality'}</option>
                    {countries.map(country => (
                      <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('country')}
                  </label>
                  <select
                    name="country"
                    value={profileData.country}
                    onChange={handleProfileChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      backgroundColor: 'white'
                    }}
                  >
                    <option value="">{t('selectCountry') || 'Select Country'}</option>
                    {countries.map(country => (
                      <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('city')}
                  </label>
                  <select
                    name="city"
                    value={profileData.city}
                    onChange={handleProfileChange}
                    disabled={!profileData.country}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      backgroundColor: profileData.country ? 'white' : '#f3f4f6',
                      cursor: profileData.country ? 'pointer' : 'not-allowed'
                    }}
                  >
                    <option value="">
                      {profileData.country 
                        ? (t('selectCity') || 'Select City') 
                        : (t('selectCountryFirst') || 'Select a country first')}
                    </option>
                    {availableCities.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('address') || 'Address'}
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={profileData.address}
                    onChange={handleProfileChange}
                    placeholder={t('enterAddress') || 'Street address, building, apartment'}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('postcode') || 'Postcode / ZIP Code'}
                  </label>
                  <input
                    type="text"
                    name="postcode"
                    value={profileData.postcode}
                    onChange={handleProfileChange}
                    placeholder={t('enterPostcode') || 'Postal code'}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>

                {errors.submit && (
                  <div style={{ 
                    background: '#fef2f2', 
                    border: '1px solid #fecaca', 
                    color: '#dc2626', 
                    padding: '0.75rem', 
                    borderRadius: '8px', 
                    marginBottom: '1rem' 
                  }}>
                    {errors.submit}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                  >
                    {isLoading ? t('savingChanges') : t('saveChanges')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setErrors({});
                      // Reset form data
                      if (user) {
                        setProfileData({
                          fullName: user.fullName || '',
                          preferredName: user.preferredName || '',
                          email: user.email || '',
                          phoneNumber: user.phoneNumber || '',
                          nationality: user.nationality || '',
                          country: user.country || '',
                          city: user.city || '',
                          address: user.address || '',
                          postcode: user.postcode || '',
                          gender: user.gender || '',
                          dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : ''
                        });
                      }
                    }}
                    className="btn btn-outline"
                    style={{ flex: 1 }}
                  >
                    {t('cancel')}
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ padding: '1.5rem' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('fullName')}:</strong> {user?.fullName || t('notProvided')}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('preferredName')}:</strong> {user?.preferredName || t('notProvided')}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('email')}:</strong> {user?.email || t('notProvided')}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('phone')}:</strong> {user?.phoneNumber || t('notProvided')}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('dateOfBirth')}:</strong> {user?.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : t('notProvided')}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('gender')}:</strong> {user?.gender || t('notProvided')}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('nationality')}:</strong> {user?.nationality || t('notProvided')}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('country')}:</strong> {user?.country || t('notProvided')}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('city')}:</strong> {user?.city || t('notProvided')}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('address') || 'Address'}:</strong> {user?.address || t('notProvided')}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('postcode') || 'Postcode'}:</strong> {user?.postcode || t('notProvided')}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{t('memberSince')}:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : t('notProvided')}
                </div>
              </div>
            )}
          </div>

          {/* Security Settings */}
          <div className="card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="card-title">{t('security')}</h2>
              {!isChangingPassword && (
                <button
                  onClick={() => setIsChangingPassword(true)}
                  className="btn btn-outline"
                  style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                >
                  {t('changePassword')}
                </button>
              )}
            </div>
            
            {isChangingPassword ? (
              <form onSubmit={handlePasswordSubmit} style={{ padding: '1.5rem' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('currentPassword')} *
                  </label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                  {errors.currentPassword && (
                    <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      {errors.currentPassword}
                    </p>
                  )}
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('newPassword')} *
                  </label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                  {errors.newPassword && (
                    <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      {errors.newPassword}
                    </p>
                  )}
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {t('confirmNewPassword')} *
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                  {errors.confirmPassword && (
                    <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                {errors.password && (
                  <div style={{ 
                    background: '#fef2f2', 
                    border: '1px solid #fecaca', 
                    color: '#dc2626', 
                    padding: '0.75rem', 
                    borderRadius: '8px', 
                    marginBottom: '1rem' 
                  }}>
                    {errors.password}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                  >
                    {isLoading ? t('updatingPassword') : t('updatePassword')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsChangingPassword(false);
                      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                      setErrors({});
                    }}
                    className="btn btn-outline"
                    style={{ flex: 1 }}
                  >
                    {t('cancel')}
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ padding: '1.5rem' }}>
                <p style={{ color: '#64748b', marginBottom: '1rem' }}>
                  {t('keepAccountSecure')}
                </p>
                <div style={{ 
                  background: '#f8fafc', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '8px', 
                  padding: '1rem' 
                }}>
                  <strong>{t('passwordRequirements')}</strong>
                  <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
                    <li>{t('passwordMinChars')}</li>
                    <li>{t('passwordCombination')}</li>
                    <li>{t('passwordAvoidPersonal')}</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
