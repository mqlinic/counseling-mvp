import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';

const Counselors = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [selectedCounselor, setSelectedCounselor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [currentMonthOffset, setCurrentMonthOffset] = useState(0); // 0 = current month, 1 = next month
  const [existingBookings, setExistingBookings] = useState({}); // Store booked slots by counselor email
  const [counselorAvailability, setCounselorAvailability] = useState({}); // Store availability from database
  const [counselorIds, setCounselorIds] = useState({}); // Store real counselor IDs from database

  // Sample therapist data
  const counselors = [
    {
      id: 'seed-demo-1',
      name: t('msMaggieLi'),
      email: 'maggiemeiqili@gmail.com',
      title: t('licensedClinicalPsychologist'),
      specialization: t('anxietyDepressionTrauma'),
      experience: "8+ years",
      languages: ["English", "Mandarin", "Cantonese"],
      hourlyRate: 75,
      image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop&crop=face",
      description: t('maggieDescription'),
      education: t('maggieEducation'),
      availability: {
        "2025-09-01": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-09-02": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-03": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-04": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-05": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-09-08": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-09-09": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-10": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-11": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-12": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-09-15": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-09-16": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-17": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-18": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-19": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-09-22": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-09-23": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-24": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-25": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-26": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-09-29": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-09-30": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-01": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-10-02": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-03": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-10-06": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-07": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-10-08": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-10-09": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-10": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-10-13": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-14": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-10-15": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-10-16": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-17": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-10-20": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-21": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-10-22": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-10-23": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-24": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-10-27": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-28": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-10-29": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-10-30": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-31": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-03": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-11-04": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-05": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-06": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-07": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-11-10": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-11-11": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-12": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-13": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-14": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-11-17": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-11-18": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-19": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-20": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-21": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-11-24": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-11-25": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-26": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-27": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-28": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-12-01": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-12-02": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-03": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-04": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-05": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-12-08": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-12-09": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-10": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-11": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-12": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-12-15": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-12-16": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-17": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-18": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-19": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-12-22": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-12-23": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-29": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-30": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-31": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        // January 2026
        "2026-01-02": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2026-01-05": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2026-01-06": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-07": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-08": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-09": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2026-01-12": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2026-01-13": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-14": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-15": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-16": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2026-01-19": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2026-01-20": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-21": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-22": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-23": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2026-01-26": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2026-01-27": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-28": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-29": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-30": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        // February 2026
        "2026-02-02": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2026-02-03": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-04": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-05": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-06": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2026-02-09": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2026-02-10": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-11": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-12": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-13": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2026-02-16": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2026-02-17": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-18": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-19": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-20": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2026-02-23": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2026-02-24": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-25": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-26": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-27": ["09:00", "10:00", "11:00", "13:00", "14:00"]
      }
    },
    {
      id: 'seed-demo-2',
      name: t('drJeffLai'),
      email: 'laiyuante1219@gmail.com',
      title: t('licensedMarriageFamilyTherapist'),
      specialization: t('relationshipsFamilyStress'),
      experience: "12+ years",
      languages: ["English", "Mandarin", "Taiwanese"],
      hourlyRate: 75,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
      description: t('jeffDescription'),
      education: t('jeffEducation'),
      availability: {
        "2025-09-01": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-02": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-03": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-04": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-05": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-08": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-09": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-10": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-11": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-12": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-15": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-16": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-17": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-18": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-19": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-22": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-23": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-24": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-25": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-09-26": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-29": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-09-30": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-10-01": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-02": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-10-03": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-06": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-10-07": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-08": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-10-09": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-10": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-10-13": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-10-14": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-15": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-10-16": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-17": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-10-20": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-10-21": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-22": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-10-23": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-24": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-10-27": ["09:00", "10:00", "11:00", "13:00", "14:00"],
        "2025-10-28": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-29": ["09:00", "10:00", "14:00", "15:00", "16:00"],
        "2025-10-30": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-10-31": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-03": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-04": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-05": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-06": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-07": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-10": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-11": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-12": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-13": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-14": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-17": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-18": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-19": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-20": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-21": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-24": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-25": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-26": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-11-27": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-11-28": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-01": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-02": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-03": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-04": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-05": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-08": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-09": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-10": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-11": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-12": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-15": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-16": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-17": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-18": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-19": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-22": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-23": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-29": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2025-12-30": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2025-12-31": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        // January 2026
        "2026-01-02": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-05": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-06": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-07": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-08": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-09": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-12": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-13": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-14": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-15": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-16": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-19": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-20": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-21": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-22": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-23": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-26": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-27": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-28": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-01-29": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-01-30": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        // February 2026
        "2026-02-02": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-03": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-04": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-05": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-06": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-09": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-10": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-11": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-12": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-13": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-16": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-17": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-18": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-19": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-20": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-23": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-24": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-25": ["10:00", "11:00", "13:00", "14:00", "15:00"],
        "2026-02-26": ["09:00", "10:00", "11:00", "14:00", "16:00"],
        "2026-02-27": ["10:00", "11:00", "13:00", "14:00", "15:00"]
      }
    }
  ];

  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 1; i <= 10; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Skip weekends
      if (date.getDay() !== 0 && date.getDay() !== 6) {
        dates.push(date);
      }
    }
    
    return dates;
  };

  const availableDates = getAvailableDates();

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTime('');
  };

  const handleTimeSelect = (time) => {
    // Convert "HH:MM" to time range string for 1 hour default
    const [h, m] = time.split(':');
    const start = `${h}:${m}`;
    const endDate = new Date(`2000-01-01T${start}:00`);
    endDate.setHours(endDate.getHours() + 1);
    const end = `${String(endDate.getHours()).padStart(2, '0')}:${String(endDate.getMinutes()).padStart(2, '0')}`;
    const range = `${start}-${end}`;
    setSelectedTime(range);
  };

  // Fetch availability, bookings, and real counselor IDs from database
  useEffect(() => {
    const fetchDataForAllCounselors = async () => {
      try {
        const bookingsMap = {};
        const availabilityMap = {};
        const idsMap = {};
        
        // First, fetch all counselors from database to get real IDs
        try {
          const counselorsResponse = await axios.get('/api/counselors');
          const dbCounselors = counselorsResponse.data.counselors || [];
          dbCounselors.forEach(dbCounselor => {
            const email = dbCounselor.user?.email;
            if (email) {
              idsMap[email] = dbCounselor._id; // Store the real Counselor ID
            }
          });
        } catch (err) {
          console.warn('Could not fetch counselors from database:', err);
        }
        
        for (const counselor of counselors) {
          try {
            // Fetch booked slots
            const bookingsResponse = await axios.get(`/api/bookings/counselor-availability/${counselor.email}`);
            bookingsMap[counselor.email] = bookingsResponse.data.bookedSlots || {};
            
            // Fetch availability from database
            const availabilityResponse = await axios.get(`/api/availability/counselor/${counselor.email}`);
            availabilityMap[counselor.email] = availabilityResponse.data.availability || {};
          } catch (err) {
            console.warn(`Could not fetch data for ${counselor.email}:`, err);
            bookingsMap[counselor.email] = {};
            availabilityMap[counselor.email] = {};
          }
        }
        
        setExistingBookings(bookingsMap);
        setCounselorAvailability(availabilityMap);
        setCounselorIds(idsMap);
      } catch (error) {
        console.error('Error fetching counselor data:', error);
      }
    };

    fetchDataForAllCounselors();
  }, []); // Run once on component mount

  // Get all slots with their booking status
  const getAllSlotsWithStatus = (counselor, dateStr) => {
    // Get availability from database (or fallback to hardcoded if not available yet)
    const dbAvailability = counselorAvailability[counselor.email] || {};
    const allSlots = dbAvailability[dateStr] || counselor.availability?.[dateStr] || [];
    const bookedSlots = existingBookings[counselor.email]?.[dateStr] || [];
    
    // Return all slots with their status (available or booked)
    return allSlots.map(slot => ({
      time: slot,
      isBooked: bookedSlots.includes(slot)
    }));
  };

  // Get count of available (non-booked) slots for a date
  const getAvailableSlotsCount = (counselor, dateStr) => {
    const slots = getAllSlotsWithStatus(counselor, dateStr);
    return slots.filter(slot => !slot.isBooked).length;
  };

  const handleBooking = () => {
    if (selectedCounselor && selectedDate && selectedTime) {
      // Store booking details in localStorage for the login/booking process
      const localNoon = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        12, 0, 0, 0
      );
      const dateISO = localNoon.toISOString().slice(0, 10); // YYYY-MM-DD fixed to selected local date
      const displayDate = selectedDate.toLocaleDateString('en-GB', { year: 'numeric', month: '2-digit', day: '2-digit' });

      // Auto-detect user's timezone
      const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      // Use real counselor ID from database if available, otherwise use email
      const realCounselorId = counselorIds[selectedCounselor.email];
      
      const bookingDetails = {
        counselorId: realCounselorId || undefined,
        counselorName: selectedCounselor.name,
        counselorEmail: selectedCounselor.email || undefined,
        date: dateISO,
        displayDate,
        time: selectedTime,
        timeZone: userTimeZone, // User's actual timezone
        timestamp: new Date().toISOString()
      };
      
      localStorage.setItem('pendingBooking', JSON.stringify(bookingDetails));
      
      // If already authenticated, go straight to booking, else to login
      if (isAuthenticated) {
        navigate('/booking', { replace: true });
      } else {
        navigate('/login', { 
          state: { 
            from: { pathname: '/booking' },
            bookingDetails: bookingDetails
          } 
        });
      }
    }
  };


  const formatTime = (time) => {
    return time;
  };

  const handleContactFormChange = (e) => {
    setContactForm({
      ...contactForm,
      [e.target.name]: e.target.value
    });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    // Here you would typically send the email
    console.log('Contact form submitted:', contactForm);
    alert(t('contactFormSubmitted'));
    setContactForm({ name: '', email: '', message: '' });
    setShowContactForm(false);
  };

  // Enhanced Dual Calendar component with month navigation
  const Calendar = ({ selectedDate, onDateSelect, counselor }) => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    // Calculate the month to display based on offset
    const displayMonth = new Date(currentYear, currentMonth + currentMonthOffset, 1);
    
    const weekdays = [t('monday'), t('tuesday'), t('wednesday'), t('thursday'), t('friday'), t('saturday'), t('sunday')];
    const monthNames = [
      t('january'), t('february'), t('march'), t('april'), t('may'), t('june'),
      t('july'), t('august'), t('september'), t('october'), t('november'), t('december')
    ];

    // Function to generate calendar dates for a given month
    const generateCalendarDates = (year, month) => {
      const firstDayOfMonth = new Date(year, month, 1);
      const startingDayOfWeek = firstDayOfMonth.getDay();
      const adjustedStartDay = startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1;
      
      const calendarDates = [];
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const daysInPrevMonth = new Date(year, month, 0).getDate();
      
      // Add previous month's trailing days
      for (let i = adjustedStartDay - 1; i >= 0; i--) {
        const date = new Date(year, month - 1, daysInPrevMonth - i);
        calendarDates.push({ date, isCurrentMonth: false });
      }
      
      // Add current month's days
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        calendarDates.push({ date, isCurrentMonth: true });
      }
      
      // Add next month's leading days to complete the grid
      const remainingDays = 42 - calendarDates.length;
      for (let day = 1; day <= remainingDays; day++) {
        const date = new Date(year, month + 1, day);
        calendarDates.push({ date, isCurrentMonth: false });
      }
      
      return calendarDates;
    };

    // Generate dates for the display month
    const monthDates = generateCalendarDates(displayMonth.getFullYear(), displayMonth.getMonth());

    // Function to render a single month calendar
    const renderMonthCalendar = (monthDates, monthYear, monthIndex) => (
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '1.5rem',
        boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        border: '1px solid rgba(124, 152, 133, 0.1)',
        maxWidth: '500px',
        width: '100%'
      }}>
        {/* Month Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '1.5rem'
        }}>
          <h3 style={{
            color: '#7C9885',
            fontSize: '1.5rem',
            fontWeight: '700',
            margin: 0
          }}>
            {monthNames[monthIndex]} {monthYear}
          </h3>
        </div>

        {/* Weekday Headers */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '0.5rem',
          marginBottom: '1rem'
        }}>
          {weekdays.map(day => (
            <div key={day} style={{
              textAlign: 'center',
              color: '#7C9885',
              fontSize: '0.9rem',
              fontWeight: '600',
              padding: '0.5rem 0'
            }}>
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '0.5rem'
        }}>
          {monthDates.map(({ date, isCurrentMonth }, index) => {
            const dateStr = date.toISOString().split('T')[0];
            const availableSlotsCount = getAvailableSlotsCount(counselor, dateStr);
            const isAvailable = availableSlotsCount > 0; // Check if there are any available slots left
            const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
            const isToday = date.toDateString() === today.toDateString();
            const isPast = date < today && !isToday;
            
            return (
              <div
                key={index}
                style={{
                  aspectRatio: '1',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '8px',
                  cursor: isAvailable && !isPast ? 'pointer' : 'not-allowed',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  background: isSelected 
                    ? 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)'
                    : isAvailable && !isPast
                      ? 'linear-gradient(135deg, #D4F4DD 0%, #E8F5E8 100%)'
                      : isPast
                        ? '#E8E8E8'
                        : '#F0F0F0',
                  border: isSelected 
                    ? '2px solid #7C9885'
                    : isAvailable && !isPast
                      ? '2px solid #4CAF50'
                      : '2px solid #CCCCCC',
                  color: isSelected
                    ? 'white'
                    : isCurrentMonth
                      ? isAvailable && !isPast
                        ? '#7C9885'
                        : '#95A5A6'
                      : '#D5D5D5',
                  opacity: isCurrentMonth ? 1 : 0.5
                }}
                onClick={() => {
                  console.log('Date clicked:', date, 'Date string:', dateStr, 'Is available:', isAvailable, 'Is past:', isPast);
                  if (isAvailable && !isPast) {
                    onDateSelect(date);
                  }
                }}
                onMouseEnter={(e) => {
                  if (isAvailable && !isPast && !isSelected) {
                    e.target.style.transform = 'scale(1.05)';
                    e.target.style.boxShadow = '0 4px 15px rgba(124, 152, 133, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isAvailable && !isPast && !isSelected) {
                    e.target.style.transform = 'scale(1)';
                    e.target.style.boxShadow = 'none';
                  }
                }}
              >
                <div style={{
                  fontSize: '1rem',
                  fontWeight: isToday ? '700' : '500'
                }}>
                  {date.getDate()}
                </div>
                {isAvailable && !isPast && (
                  <div style={{
                    fontSize: '0.7rem',
                    marginTop: '0.2rem',
                    opacity: 0.8
                  }}>
                    {availableSlotsCount}
                  </div>
                )}
                {/* Available date indicator dot */}
                {isAvailable && !isPast && !isSelected && (
                  <div style={{
                    position: 'absolute',
                    top: '4px',
                    right: '4px',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#4CAF50',
                    boxShadow: '0 1px 3px rgba(76, 175, 80, 0.3)'
                  }} />
                )}
                {/* Today indicator */}
                {isToday && (
                  <div style={{
                    position: 'absolute',
                    bottom: '2px',
                    width: '4px',
                    height: '4px',
                    borderRadius: '50%',
                    background: isSelected ? 'white' : '#7C9885'
                  }} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );

    return (
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '1.5rem',
        boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        border: '1px solid rgba(124, 152, 133, 0.1)'
      }}>
        {/* Navigation Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          {/* Previous Button - Only show when viewing next month (offset = 1) */}
          {currentMonthOffset === 1 ? (
            <button
              onClick={() => setCurrentMonthOffset(0)}
              style={{
                background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(124, 152, 133, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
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
              ← {t('previous')}
            </button>
          ) : (
            <div style={{ width: '120px' }} /> // Spacer to keep title centered
          )}
          
          <h2 style={{
            color: '#7C9885',
            fontSize: '1.8rem',
            fontWeight: '700',
            margin: 0,
            textAlign: 'center'
          }}>
            {monthNames[displayMonth.getMonth()]} {displayMonth.getFullYear()}
          </h2>
          
          {/* Next Button - Only show when viewing current month (offset = 0) */}
          {currentMonthOffset === 0 ? (
            <button
              onClick={() => setCurrentMonthOffset(1)}
              style={{
                background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(124, 152, 133, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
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
              {t('next')} →
            </button>
          ) : (
            <div style={{ width: '120px' }} /> // Spacer to keep title centered
          )}
        </div>

        {/* Single Month Layout */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '1.5rem'
        }}>
          {renderMonthCalendar(monthDates, displayMonth.getFullYear(), displayMonth.getMonth())}
        </div>

        {/* Legend */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '1.5rem',
          marginTop: '1rem',
          fontSize: '0.8rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '4px',
              background: 'linear-gradient(135deg, #D4F4DD 0%, #E8F5E8 100%)',
              border: '2px solid #4CAF50',
              position: 'relative'
            }}>
              <div style={{
                position: 'absolute',
                top: '1px',
                right: '1px',
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                background: '#4CAF50'
              }} />
            </div>
            <span style={{ color: '#7C9885', fontWeight: '600' }}>{t('available')}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '4px',
              background: '#F0F0F0',
              border: '2px solid #CCCCCC'
            }} />
            <span style={{ color: '#95A5A6', fontWeight: '600' }}>{t('unavailable')}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', background: '#FAF9F6', padding: '2rem 0' }}>
      <div className="container">
        <div className="text-center mb-6">
          <h1 style={{ 
            color: '#7C9885', 
            marginBottom: '1rem',
            fontSize: '3rem',
            fontWeight: '700',
            textShadow: '0 2px 10px rgba(124, 152, 133, 0.1)'
          }}>
            {t('chooseCounselor')}
          </h1>
          <p style={{ 
            color: '#64748b', 
            fontSize: '1.2rem', 
            maxWidth: '700px', 
            margin: '0 auto',
            lineHeight: '1.6'
          }}>
            {t('counselorSubtitle')}
          </p>
        </div>

        <div className="grid" style={{ gap: '2rem', gridTemplateColumns: '1fr', maxWidth: '600px', margin: '0 auto' }}>
          {counselors.map((counselor) => (
            <React.Fragment key={counselor.id}>
              <div className="card" style={{ 
                border: selectedCounselor?.id === counselor.id ? '3px solid #7C9885' : '1px solid rgba(124, 152, 133, 0.1)',
                transition: 'all 0.3s ease',
                background: 'white',
                boxShadow: selectedCounselor?.id === counselor.id ? '0 20px 60px rgba(124, 152, 133, 0.15)' : '0 10px 40px rgba(0,0,0,0.08)',
                transform: selectedCounselor?.id === counselor.id ? 'translateY(-4px)' : 'none'
              }}>
                {/* Counselor Header */}
                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem' }}>
                  <img 
                    src={counselor.image} 
                    alt={counselor.name}
                    style={{ 
                      width: '120px', 
                      height: '120px', 
                      borderRadius: '50%', 
                      objectFit: 'cover'
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <h3 style={{ 
                      color: '#2C3E50', 
                      marginBottom: '0.75rem',
                      fontSize: '1.5rem',
                      fontWeight: '700'
                    }}>
                      {counselor.name}
                    </h3>
                    <p style={{ 
                      color: '#7C9885', 
                      fontWeight: '600', 
                      marginBottom: '0.5rem',
                      fontSize: '1.1rem'
                    }}>
                      {counselor.title}
                    </p>
                    <p style={{ 
                      color: '#64748b', 
                      fontSize: '1rem', 
                      marginBottom: '1rem',
                      lineHeight: '1.5'
                    }}>
                      {counselor.specialization}
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                      <span style={{ 
                        background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)', 
                        color: 'white', 
                        padding: '0.5rem 1rem', 
                        borderRadius: '25px', 
                        fontSize: '0.9rem',
                        border: 'none',
                        fontWeight: '600',
                        boxShadow: '0 4px 15px rgba(124, 152, 133, 0.3)'
                      }}>
                        {counselor.experience} {t('experience')}
                      </span>
                      <span style={{ 
                        background: 'linear-gradient(135deg, #A8B5A0 0%, #C4D1C0 100%)', 
                        color: 'white', 
                        padding: '0.5rem 1rem', 
                        borderRadius: '25px', 
                        fontSize: '0.9rem',
                        border: 'none',
                        fontWeight: '600',
                        boxShadow: '0 4px 15px rgba(168, 181, 160, 0.3)'
                      }}>
                        {counselor.languages.join(', ')}
                      </span>
                      <span style={{ 
                        background: 'linear-gradient(135deg, #D5BCAD 0%, #E8C4B0 100%)', 
                        color: 'white', 
                        padding: '0.5rem 1rem', 
                        borderRadius: '25px', 
                        fontSize: '0.9rem',
                        border: 'none',
                        fontWeight: '600',
                        boxShadow: '0 4px 15px rgba(213, 188, 173, 0.3)'
                      }}>
                        £{counselor.hourlyRate}/hour
                      </span>
          </div>
                  </div>
                </div>
                
                {/* Counselor Description */}
                <p style={{ 
                  color: '#64748b', 
                  fontSize: '1rem', 
                  lineHeight: '1.6', 
                  marginBottom: '1.5rem'
                }}>
                  {counselor.description}
                </p>
                
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <span style={{ 
                    background: 'linear-gradient(135deg, #D5BCAD 0%, #E8C4B0 100%)', 
                    color: 'white', 
                    padding: '0.5rem 1rem', 
                    borderRadius: '25px', 
                    fontSize: '0.9rem',
                    border: 'none',
                    fontWeight: '600',
                    boxShadow: '0 4px 15px rgba(232, 180, 160, 0.3)'
                  }}>
                    {counselor.education}
                  </span>
            </div>

                {/* Select Counselor Button */}
                <button
                  onClick={() => setSelectedCounselor(counselor)}
                  style={{ 
                    width: '100%', 
                    marginTop: '1.5rem',
                    padding: '1rem 2rem',
                    borderRadius: '12px',
                    border: selectedCounselor?.id === counselor.id ? '2px solid #7C9885' : '2px solid #A8B5A0',
                    background: selectedCounselor?.id === counselor.id ? '#7C9885' : 'transparent',
                    color: selectedCounselor?.id === counselor.id ? 'white' : '#7C9885',
                    fontWeight: '600',
                    fontSize: '1rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: selectedCounselor?.id === counselor.id ? '0 4px 15px rgba(124, 152, 133, 0.2)' : 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedCounselor?.id !== counselor.id) {
                      e.target.style.background = '#F5F1ED';
                      e.target.style.borderColor = '#7C9885';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedCounselor?.id !== counselor.id) {
                      e.target.style.background = 'transparent';
                      e.target.style.borderColor = '#A8B5A0';
                    }
                  }}
                >
                  {selectedCounselor?.id === counselor.id ? t('selected') : t('selectThisCounselor')}
                </button>
            </div>

              {/* Date and Time Selection - Show immediately after selected counselor */}
              {selectedCounselor?.id === counselor.id && (
                <div className="card" style={{ 
                  marginTop: '2rem',
                  background: 'white',
                  border: 'none',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.08)'
                }}>
                  <h3 style={{ 
                    color: '#7C9885', 
                    marginBottom: '1.5rem', 
                    borderBottom: '2px solid #F5F1ED', 
                    paddingBottom: '1rem',
                    fontSize: '1.8rem',
                    fontWeight: '700'
                  }}>
                    {t('selectDateTime')} {selectedCounselor.name}
                  </h3>
                  
                  {/* Calendar View */}
                  <div style={{ marginBottom: '2rem' }}>
                    <h4 style={{ 
                      marginBottom: '1rem', 
                      color: '#2C3E50',
                      fontSize: '1.2rem',
                      fontWeight: '600'
                    }}>
                      {t('availableDates')}
                    </h4>
                    <Calendar 
                      dates={availableDates}
                      selectedDate={selectedDate}
                      onDateSelect={handleDateSelect}
                      counselor={selectedCounselor}
              />
            </div>

                  {/* Time Selection */}
                  {selectedDate && (
                    <div style={{ marginBottom: '2rem' }}>
                      <h4 style={{ 
                        marginBottom: '1rem', 
                        color: '#2C3E50',
                        fontSize: '1.2rem',
                        fontWeight: '600'
                      }}>
                        {t('availableTimes')} - {selectedDate.toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })} ({new Date().toLocaleTimeString('en-US', { 
                          timeZoneName: 'short' 
                        }).split(' ').pop()})
                      </h4>
                      <div style={{ 
                        display: 'flex', 
                        gap: '1.5rem', 
                        fontSize: '0.85rem', 
                        color: '#64748b',
                        marginBottom: '1rem'
                      }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: 'linear-gradient(135deg, #F8F9FA 0%, #FFFFFF 100%)', border: '2px solid #E8E4E0' }}></div>
                          {t('available')}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: '#F5F5F5', border: '2px solid #CCCCCC' }}></div>
                          {t('booked')}
                        </span>
                      </div>
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', 
                        gap: '0.75rem',
                        marginBottom: '1rem'
                      }}>
                        {getAllSlotsWithStatus(selectedCounselor, selectedDate.toISOString().split('T')[0])?.map(({ time, isBooked }) => (
                          <button
                            key={time}
                            onClick={() => !isBooked && handleTimeSelect(time)}
                            disabled={isBooked}
                            style={{
                              padding: '1rem',
                              border: isBooked 
                                ? '2px solid #CCCCCC' 
                                : selectedTime?.startsWith(time) ? '2px solid #D5BCAD' : '2px solid #E8E4E0',
                              borderRadius: '12px',
                              background: isBooked
                                ? '#F5F5F5'
                                : selectedTime?.startsWith(time) 
                                  ? 'linear-gradient(135deg, #D5BCAD 0%, #E8C4B0 100%)' 
                                  : 'linear-gradient(135deg, #F8F9FA 0%, #FFFFFF 100%)',
                              color: isBooked 
                                ? '#999999'
                                : selectedTime?.startsWith(time) ? 'white' : '#2C3E50',
                              cursor: isBooked ? 'not-allowed' : 'pointer',
                              fontWeight: selectedTime?.startsWith(time) ? '600' : '500',
                              transition: 'all 0.3s ease',
                              boxShadow: isBooked
                                ? 'none'
                                : selectedTime?.startsWith(time) 
                                  ? '0 4px 15px rgba(213, 188, 173, 0.3)' 
                                  : '0 2px 8px rgba(0,0,0,0.05)',
                              fontSize: '0.95rem',
                              opacity: isBooked ? 0.5 : 1,
                              position: 'relative'
                            }}
                            onMouseEnter={(e) => {
                              if (!isBooked && !selectedTime?.startsWith(time)) {
                                e.target.style.background = 'linear-gradient(135deg, #F5F1ED 0%, #F8F9FA 100%)';
                                e.target.style.borderColor = '#D5BCAD';
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 4px 12px rgba(213, 188, 173, 0.2)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!isBooked && !selectedTime?.startsWith(time)) {
                                e.target.style.background = 'linear-gradient(135deg, #F8F9FA 0%, #FFFFFF 100%)';
                                e.target.style.borderColor = '#E8E4E0';
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
                              }
                            }}
                          >
                            {formatTime(time)}
                            {isBooked && (
                              <span style={{
                                display: 'block',
                                fontSize: '0.7rem',
                                marginTop: '0.25rem',
                                color: '#999999',
                                fontWeight: '400'
                              }}>
                                {t('booked')}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                      
                      {/* Selected Time Summary */}
                      {selectedTime && (
                        <div style={{
                          background: 'linear-gradient(135deg, #E8F5E8 0%, #F0F9F0 100%)',
                          border: '2px solid #A8B5A0',
                          borderRadius: '12px',
                          padding: '1rem',
                          marginBottom: '1rem'
                        }}>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            color: '#7C9885',
                            fontWeight: '600',
                            fontSize: '1rem'
                          }}>
                            <span>{selectedDate.toLocaleDateString('en-US', { 
                              weekday: 'long', 
                              month: 'short', 
                              day: 'numeric' 
                            })}</span>
                            <span>•</span>
                            <span>{selectedTime} ({new Date().toLocaleTimeString('en-US', { 
                              timeZoneName: 'short' 
                            }).split(' ').pop()})</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Booking Button */}
                  {selectedDate && selectedTime && (
                    <button
                      onClick={handleBooking}
                      style={{ 
                        width: '100%', 
                        padding: '1.25rem 2rem',
                        fontSize: '1.2rem',
                        fontWeight: '700',
                        background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 6px 20px rgba(124, 152, 133, 0.3)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.transform = 'translateY(-3px)';
                        e.target.style.boxShadow = '0 10px 30px rgba(124, 152, 133, 0.4)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 6px 20px rgba(124, 152, 133, 0.3)';
                      }}
                    >
                      {t('proceedToLogin')}
                    </button>
                  )}
                </div>
              )}
            </React.Fragment>
          ))}
              </div>

        {/* Need Help Choosing Section */}
        <div className="card text-center" style={{ 
          marginTop: '2rem', 
          background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)', 
          color: 'white',
          border: 'none',
          boxShadow: '0 10px 40px rgba(124, 152, 133, 0.2)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
            pointerEvents: 'none'
          }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h3 style={{ 
              marginBottom: '1rem', 
              fontSize: '1.5rem',
              fontWeight: '700',
              textShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}>
              {t('needHelpChoosing')}
            </h3>
            <p style={{ 
              marginBottom: '1.5rem', 
              opacity: 0.95,
              fontSize: '1.1rem',
              lineHeight: '1.6',
              maxWidth: '500px',
              margin: '0 auto 1.5rem'
            }}>
              {t('needHelpText')}
            </p>
            <button 
              onClick={() => setShowContactForm(!showContactForm)}
              className="btn btn-accent" 
              style={{ 
                background: 'white',
                border: 'none',
                color: '#7C9885',
                fontWeight: '600',
                padding: '1rem 2rem',
                fontSize: '1.1rem',
                boxShadow: '0 4px 15px rgba(255,255,255,0.3)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 25px rgba(255,255,255,0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 15px rgba(255,255,255,0.3)';
              }}>
              {t('contactSupport')}
            </button>
          </div>
        </div>

        {/* Contact Form Modal */}
        {showContactForm && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '2rem'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '2rem',
              maxWidth: '500px',
              width: '100%',
              maxHeight: '90vh',
              overflow: 'auto',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              position: 'relative'
            }}>
              {/* Close Button */}
              <button
                onClick={() => setShowContactForm(false)}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: '#7C9885',
                  width: '30px',
                  height: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  transition: 'background 0.3s ease'
                }}
                onMouseEnter={(e) => e.target.style.background = '#F5F1ED'}
                onMouseLeave={(e) => e.target.style.background = 'none'}
              >
                ×
              </button>

              <h3 style={{
                color: '#7C9885',
                fontSize: '1.8rem',
                fontWeight: '700',
                marginBottom: '1rem',
                textAlign: 'center'
              }}>
                {t('contactSupport')}
              </h3>

              <p style={{
                color: '#64748b',
                fontSize: '1rem',
                textAlign: 'center',
                marginBottom: '2rem',
                lineHeight: '1.6'
              }}>
                {t('contactFormDescription')}
              </p>

              <form onSubmit={handleContactSubmit}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{
                    display: 'block',
                    color: '#2C3E50',
                    fontSize: '1rem',
                    fontWeight: '600',
                    marginBottom: '0.5rem'
                  }}>
                    {t('yourName')} *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={contactForm.name}
                    onChange={handleContactFormChange}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '2px solid #E8E4E0',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      transition: 'border-color 0.3s ease',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#7C9885'}
                    onBlur={(e) => e.target.style.borderColor = '#E8E4E0'}
                    placeholder={t('enterYourName')}
                  />
                </div>
                
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{
                    display: 'block',
                    color: '#2C3E50',
                    fontSize: '1rem',
                    fontWeight: '600',
                    marginBottom: '0.5rem'
                  }}>
                    {t('emailAddress')} *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={contactForm.email}
                    onChange={handleContactFormChange}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '2px solid #E8E4E0',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      transition: 'border-color 0.3s ease',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#7C9885'}
                    onBlur={(e) => e.target.style.borderColor = '#E8E4E0'}
                    placeholder={t('enterYourEmail')}
                  />
                </div>
                
                <div style={{ marginBottom: '2rem' }}>
                  <label style={{
                    display: 'block',
                    color: '#2C3E50',
                    fontSize: '1rem',
                    fontWeight: '600',
                    marginBottom: '0.5rem'
                  }}>
                    {t('yourMessage')} *
                  </label>
                  <textarea
                    name="message"
                    value={contactForm.message}
                    onChange={handleContactFormChange}
                    required
                    rows={4}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '2px solid #E8E4E0',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      transition: 'border-color 0.3s ease',
                      resize: 'vertical',
                      minHeight: '120px',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#7C9885'}
                    onBlur={(e) => e.target.style.borderColor = '#E8E4E0'}
                    placeholder={t('enterYourMessage')}
                  />
                </div>
                
                <div style={{
                  background: 'rgba(124, 152, 133, 0.1)',
                  border: '1px solid rgba(124, 152, 133, 0.2)',
                  borderRadius: '8px',
                  padding: '1rem',
                  marginBottom: '2rem'
                }}>
                  <p style={{
                    color: '#7C9885',
                    fontSize: '0.9rem',
                    margin: 0,
                    textAlign: 'center',
                    fontWeight: '600'
                  }}>
                    ⏰ {t('responseTime')}
                  </p>
                </div>
                
                <button
                  type="submit"
                  style={{
                    width: '100%',
                    background: 'linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '1rem 2rem',
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 15px rgba(124, 152, 133, 0.3)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(124, 152, 133, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 15px rgba(124, 152, 133, 0.3)';
                  }}
                >
                  {t('sendMessage')}
                </button>
              </form>
              </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .calendar {
          border: 1px solid #E8E4E0;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
        }
        
        .calendar-header {
          background: linear-gradient(135deg, #F5F1ED 0%, #FAF9F6 100%);
          border-bottom: 2px solid #E8E4E0;
          display: grid;
          grid-template-columns: repeat(5, 1fr);
        }
        
        .calendar-weekday {
          padding: 1rem;
          text-align: center;
          font-weight: 600;
          color: #7C9885;
          border-right: 1px solid #E8E4E0;
          background: linear-gradient(135deg, #F5F1ED 0%, #FAF9F6 100%);
        }
        
        .calendar-week {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          border-bottom: 1px solid #E8E4E0;
        }
        
        .calendar-day {
          padding: 1rem;
          text-align: center;
          border-right: 1px solid #E8E4E0;
          cursor: pointer;
          transition: all 0.3s ease;
          min-height: 80px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
        }
        
        .calendar-day.available:hover {
          background: #F5F1ED;
          transform: translateY(-2px);
        }
        
        .calendar-day.selected {
          background: linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(124, 152, 133, 0.3);
        }
        
        .calendar-day.unavailable {
          background: #F5F1ED;
          color: #9ca3af;
          cursor: not-allowed;
        }
        
        .calendar-date {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 6px;
        }
        
        .calendar-slots {
          display: block;
          font-size: 0.8rem;
          opacity: 0.8;
        }
      `}</style>
    </div>
  );
};

export default Counselors; 