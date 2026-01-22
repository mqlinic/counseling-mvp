const nodemailer = require('nodemailer');
const { google } = require('googleapis');

// Create transporter
const createTransporter = () => {
  // Check if using Google Workspace SMTP Relay
  if (process.env.USE_SMTP_RELAY === 'true') {
    const transportConfig = {
      host: 'smtp-relay.gmail.com',
      port: 587,
      secure: false, // use TLS
    };

    // Only add auth if password is provided
    if (process.env.EMAIL_PASS) {
      transportConfig.auth = {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      };
    }

    return nodemailer.createTransport(transportConfig);
  }
  
  // Default Gmail configuration
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Create Google Calendar event with Meet link
const createGoogleCalendarEvent = async (booking) => {
  try {
    console.log('Creating Google Calendar event...');
    
    // Build Google Calendar client using OAuth (preferred) or Service Account (fallback)
    let calendar;
    let calendarId;
    let authDescription;
    if (process.env.GOOGLE_REFRESH_TOKEN && process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
      // OAuth2 acting as the real Gmail user (works for personal Gmail too)
      const oauth2 = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URI
      );
      oauth2.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
      calendar = google.calendar({ version: 'v3', auth: oauth2 });
      calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';
      authDescription = 'oauth2';
    } else {
      // Service account (requires Workspace + domain delegation to create Meet links)
      const saAuth = new google.auth.GoogleAuth({
        keyFile: process.env.GOOGLE_SERVICE_ACCOUNT_PATH || './counseling-mvp-service-account.json',
        scopes: ['https://www.googleapis.com/auth/calendar'],
      });
      calendar = google.calendar({ version: 'v3', auth: saAuth });
      calendarId = process.env.GOOGLE_CALENDAR_ID;
      authDescription = 'service_account';
    }
    console.log('Calendar auth mode:', authDescription, 'calendarId:', calendarId || 'primary');

    // Use the pre-computed UTC times from the booking
    const startDateTime = new Date(booking.startAtUtc);
    const endDateTime = new Date(booking.endAtUtc);
    
    console.log('Using UTC times for calendar event:', {
      startAtUtc: booking.startAtUtc,
      endAtUtc: booking.endAtUtc,
      startDateTime: startDateTime.toISOString(),
      endDateTime: endDateTime.toISOString(),
      timeZone: booking.clientTimeZone || booking.displayTimeZone || 'Europe/London'
    });

    // Create calendar event
    const event = {
      summary: `Counseling Session - ${booking.counselor?.user?.fullName || booking.counselorName || 'Counselor'}`,
      description: `Counseling session with ${booking.counselor?.user?.fullName || booking.counselorName || 'Counselor'}\n\nClient: ${booking.user.fullName}\nEmail: ${booking.user.email}\nBooking ID: ${booking._id}`,
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: booking.clientTimeZone || booking.displayTimeZone || 'Europe/London',
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: booking.clientTimeZone || booking.displayTimeZone || 'Europe/London',
      },
      conferenceData: {
        createRequest: {
          requestId: `counseling-${booking._id}-${Date.now()}`,
          conferenceSolutionKey: {
            type: 'hangoutsMeet'
          }
        }
      },
      attendees: [
        { email: booking.user.email, displayName: booking.user.fullName },
        ...(booking.counselorEmail ? [{ email: booking.counselorEmail, displayName: booking.counselor?.fullName || booking.counselorName || 'Counselor' }] : []),
        { email: process.env.EMAIL_FROM, displayName: 'MQlinic Counseling' }
      ],
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 }, // 24 hours before
          { method: 'popup', minutes: 10 }, // 10 minutes before
        ],
      },
    };

    // Create the event
    console.log('Creating calendar event with data:', JSON.stringify(event, null, 2));
    const response = await calendar.events.insert({
      calendarId: calendarId || 'primary',
      resource: event,
      conferenceDataVersion: 1,
      sendUpdates: 'all',
    });

    console.log('Google Calendar event created:', response.data.id);
    console.log('Full response data:', JSON.stringify(response.data, null, 2));
    
    const entryPoints = response.data.conferenceData?.entryPoints || [];
    const videoEntry = entryPoints.find(ep => ep.entryPointType === 'video');
    const meetUri = videoEntry?.uri || 'https://meet.google.com/new';
    console.log('Conference data:', response.data.conferenceData);
    console.log('Entry points:', entryPoints);
    console.log('Video entry:', videoEntry);
    console.log('Meet link (resolved):', meetUri);
    
    return {
      link: meetUri,
      meetingId: response.data.conferenceData?.conferenceId || 'new',
      eventId: response.data.id,
      startTime: startDateTime,
      endTime: endDateTime
    };
  } catch (error) {
    console.error('Error creating Google Calendar event:', error);
    
    // Fallback: Generate a unique meeting link
    const meetingId = 'new';
    const fallbackLink = 'https://meet.google.com/new';
  
  return {
      link: fallbackLink,
      meetingId: meetingId,
      startTime: new Date(booking.date),
      endTime: new Date(booking.date),
      note: "Fallback meeting link - calendar integration failed"
    };
  }
};

// Send payment confirmation email
const sendPaymentConfirmationEmail = async (booking) => {
  try {
    console.log('Starting to send payment confirmation email...');
    console.log('Email config check:', {
      EMAIL_USER: process.env.EMAIL_USER ? 'Set' : 'Missing',
      EMAIL_PASS: process.env.EMAIL_PASS ? 'Set' : 'Missing',
      EMAIL_FROM: process.env.EMAIL_FROM
    });
    
    const transporter = createTransporter();
    
    // Create Google Calendar event with Meet link
    const meetingInfo = await createGoogleCalendarEvent(booking);
    console.log('Generated meeting info:', meetingInfo);
    
    // Update booking with meeting link
    booking.meetingLink = meetingInfo.link;
    booking.calendarEventId = meetingInfo.eventId;
    await booking.save();

    // Get the start and end times for email formatting
    const startDateTime = new Date(booking.startAtUtc);
    const endDateTime = new Date(booking.endAtUtc);

    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px; font-weight: 700;">Payment Confirmed! | 付款確認！</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.95;">Your counseling session has been successfully booked and paid for.</p>
          <p style="margin: 5px 0 0 0; font-size: 16px; opacity: 0.95;">您的諮詢課程已成功預約並付款。</p>
        </div>
        
        <div style="padding: 30px; background: #FAF9F6;">
          <h2 style="color: #7C9885; margin-bottom: 20px; font-size: 24px; font-weight: 700;">Session Details | 課程詳情</h2>
          
          <div style="background: white; padding: 25px; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 8px 32px rgba(0,0,0,0.1); border: 1px solid rgba(124, 152, 133, 0.1);">
            <p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Counselor | 諮詢師:</strong> ${booking.counselor?.user?.fullName || booking.counselorName || 'Counselor'}</p>
            <p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Date | 日期:</strong> ${startDateTime.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              timeZone: booking.clientTimeZone || booking.displayTimeZone || 'Europe/London'
            })}</p>
            <p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Time | 時間:</strong> ${startDateTime.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              timeZone: booking.clientTimeZone || booking.displayTimeZone || 'Europe/London'
            })} - ${endDateTime.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              timeZone: booking.clientTimeZone || booking.displayTimeZone || 'Europe/London'
            })}</p>
            <p style="margin: 8px 0; color: #64748b; font-size: 14px; font-style: italic;"><strong>Your Timezone | 您的時區:</strong> ${(booking.clientTimeZone || booking.displayTimeZone || 'Europe/London').replace(/_/g, ' ')}</p>
            <p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Duration | 時長:</strong> ${booking.duration} minutes | ${booking.duration} 分鐘</p>
            <p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Amount Paid | 已付金額:</strong> £${booking.amount.toFixed(2)}</p>
          </div>
          
          <div style="background: linear-gradient(135deg, #E8F5E8 0%, #F0F9F0 100%); padding: 25px; border-radius: 12px; margin-bottom: 20px; border: 2px solid #A8B5A0; box-shadow: 0 4px 15px rgba(124, 152, 133, 0.1);">
            <h3 style="color: #7C9885; margin-top: 0; font-size: 20px; font-weight: 700;">Google Meet Link | Google Meet 連結</h3>
            <p style="margin-bottom: 15px; color: #2C3E50; font-size: 16px;">Your session will be conducted via Google Meet. The meeting has been added to your calendar.</p>
            <p style="margin-bottom: 15px; color: #2C3E50; font-size: 16px;">您的課程將通過 Google Meet 進行。會議已添加到您的日曆中。</p>
            <a href="${meetingInfo.link}" style="background: linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 12px; display: inline-block; font-weight: 700; font-size: 16px; box-shadow: 0 4px 15px rgba(124, 152, 133, 0.3);">
              Join Meeting | 加入會議
            </a>
            <p style="margin-top: 15px; font-size: 14px; color: #64748b; background: rgba(124, 152, 133, 0.1); padding: 10px; border-radius: 8px;">
              <strong>Meeting ID | 會議 ID:</strong> ${meetingInfo.meetingId}<br>
              <strong>Calendar Event | 日曆事件:</strong> This meeting has been added to both your and your counselor's calendars. | 此會議已添加到您和諮詢師的日曆中。
            </p>
          </div>
          
          <div style="background: linear-gradient(135deg, #D5BCAD 0%, #E8C4B0 100%); padding: 25px; border-radius: 12px; border: 2px solid #D5BCAD; box-shadow: 0 4px 15px rgba(213, 188, 173, 0.2);">
            <h3 style="color: #8B4513; margin-top: 0; font-size: 20px; font-weight: 700;">Important Reminders | 重要提醒</h3>
            <ul style="margin: 0; padding-left: 20px; color: #2C3E50; font-size: 16px;">
              <li style="margin-bottom: 8px;">Please join the meeting 5 minutes before your scheduled time | 請在預定時間前 5 分鐘加入會議</li>
              <li style="margin-bottom: 8px;">Ensure you have a stable internet connection | 確保您有穩定的網絡連接</li>
              <li style="margin-bottom: 8px;">Find a quiet, private space for your session | 尋找一個安靜、私密的空間進行諮詢</li>
              <li style="margin-bottom: 8px;">Have your camera and microphone ready | 準備好您的攝像頭和麥克風</li>
            </ul>
          </div>
          
          <div style="margin-top: 30px; text-align: center; background: rgba(124, 152, 133, 0.1); padding: 20px; border-radius: 12px;">
            <p style="color: #64748b; font-size: 16px; margin-bottom: 10px;">
              If you need to reschedule or cancel your appointment, please contact us at least 48 hours in advance.<br>
              如需重新安排或取消預約，請至少提前 48 小時聯繫我們。
            </p>
            <p style="color: #64748b; font-size: 16px; margin: 0;">
              For any questions or concerns, please don't hesitate to reach out to our support team.<br>
              如有任何問題或疑慮，請隨時聯繫我們的支持團隊。
            </p>
          </div>
        </div>
        
        <div style="background: linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%); color: white; padding: 25px; text-align: center; font-size: 16px;">
          <p style="margin: 0; font-weight: 600;">© 2024 MQlinic Counseling. All rights reserved.</p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"MQlinic Counseling" <${process.env.EMAIL_FROM}>`,
      to: booking.user.email,
      subject: 'Payment Confirmed - Your Counseling Session Details | 付款確認 - 您的諮詢課程詳情',
      html: emailContent,
      headers: {
        'X-Mailer': 'MQlinic Counseling System',
        'X-Priority': '3',
        'X-MSMail-Priority': 'Normal',
        'Importance': 'Normal'
      }
    };

    console.log('Sending email to:', booking.user.email);
    console.log('Email from:', process.env.EMAIL_FROM);
    
    const result = await transporter.sendMail(mailOptions);
    console.log('Payment confirmation email sent successfully:', result.messageId);
    
    // Also send email to counselor if counselorEmail exists
    if (booking.counselorEmail) {
      try {
        await sendCounselorNotificationEmail(booking, meetingInfo);
      } catch (error) {
        console.error('Error sending counselor notification email:', error);
        // Don't throw - client email is more important
      }
    }
  } catch (error) {
    console.error('Error sending payment confirmation email:', error);
    throw error;
  }
};

// Send notification email to counselor
const sendCounselorNotificationEmail = async (booking, meetingInfo) => {
  try {
    console.log('Sending notification email to counselor...');
    const transporter = createTransporter();
    
    // Get the start and end times for email formatting
    const startDateTime = new Date(booking.startAtUtc);
    const endDateTime = new Date(booking.endAtUtc);

    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px; font-weight: 700;">New Session Booking | 新課程預約</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.95;">You have a new counseling session scheduled.</p>
          <p style="margin: 5px 0 0 0; font-size: 16px; opacity: 0.95;">您有一個新的諮詢課程預約。</p>
        </div>
        
        <div style="padding: 30px; background: #FAF9F6;">
          <h2 style="color: #7C9885; margin-bottom: 20px; font-size: 24px; font-weight: 700;">Session Details | 課程詳情</h2>
          
          <div style="background: white; padding: 25px; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 8px 32px rgba(0,0,0,0.1); border: 1px solid rgba(124, 152, 133, 0.1);">
            <p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Client | 客戶:</strong> ${booking.user.fullName}</p>
            <p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Client Email | 客戶電郵:</strong> ${booking.user.email}</p>
            ${booking.user.phoneNumber ? `<p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Client Phone | 客戶電話:</strong> ${booking.user.phoneNumber}</p>` : ''}
            <p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Date | 日期:</strong> ${startDateTime.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              timeZone: booking.counselorTimeZone || booking.displayTimeZone || 'Europe/London'
            })}</p>
            <p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Time | 時間:</strong> ${startDateTime.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              timeZone: booking.counselorTimeZone || booking.displayTimeZone || 'Europe/London'
            })} - ${endDateTime.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              timeZone: booking.counselorTimeZone || booking.displayTimeZone || 'Europe/London'
            })}</p>
            <p style="margin: 8px 0; color: #64748b; font-size: 14px; font-style: italic;"><strong>Your Timezone | 您的時區:</strong> ${(booking.counselorTimeZone || 'Asia/Taipei').replace(/_/g, ' ')}</p>
            ${booking.clientTimeZone && booking.clientTimeZone !== booking.counselorTimeZone ? `<p style="margin: 8px 0; color: #64748b; font-size: 14px; font-style: italic;"><strong>Client Timezone | 客戶時區:</strong> ${booking.clientTimeZone.replace(/_/g, ' ')}</p>` : ''}
            <p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Duration | 時長:</strong> ${booking.duration} minutes | ${booking.duration} 分鐘</p>
            <p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Session Fee | 課程費用:</strong> £${booking.amount.toFixed(2)} (Paid | 已付)</p>
            ${booking.notes ? `<p style="margin: 8px 0; color: #2C3E50; font-size: 16px;"><strong style="color: #7C9885;">Client Notes | 客戶備註:</strong> ${booking.notes}</p>` : ''}
          </div>
          
          <div style="background: linear-gradient(135deg, #E8F5E8 0%, #F0F9F0 100%); padding: 25px; border-radius: 12px; margin-bottom: 20px; border: 2px solid #A8B5A0; box-shadow: 0 4px 15px rgba(124, 152, 133, 0.1);">
            <h3 style="color: #7C9885; margin-top: 0; font-size: 20px; font-weight: 700;">Google Meet Link | Google Meet 連結</h3>
            <p style="margin-bottom: 15px; color: #2C3E50; font-size: 16px;">This session will be conducted via Google Meet. The meeting has been added to your calendar.</p>
            <p style="margin-bottom: 15px; color: #2C3E50; font-size: 16px;">此課程將通過 Google Meet 進行。會議已添加到您的日曆中。</p>
            <a href="${meetingInfo.link}" style="background: linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 12px; display: inline-block; font-weight: 700; font-size: 16px; box-shadow: 0 4px 15px rgba(124, 152, 133, 0.3);">
              Join Meeting | 加入會議
            </a>
            <p style="margin-top: 15px; font-size: 14px; color: #64748b; background: rgba(124, 152, 133, 0.1); padding: 10px; border-radius: 8px;">
              <strong>Meeting ID:</strong> ${meetingInfo.meetingId}<br>
              <strong>Calendar Event:</strong> This meeting has been added to your calendar.
            </p>
          </div>
          
          <div style="background: linear-gradient(135deg, #D5BCAD 0%, #E8C4B0 100%); padding: 25px; border-radius: 12px; border: 2px solid #D5BCAD; box-shadow: 0 4px 15px rgba(213, 188, 173, 0.2);">
            <h3 style="color: #8B4513; margin-top: 0; font-size: 20px; font-weight: 700;">Important Reminders</h3>
            <ul style="margin: 0; padding-left: 20px; color: #2C3E50; font-size: 16px;">
              <li style="margin-bottom: 8px;">Please be ready 5 minutes before the scheduled time</li>
              <li style="margin-bottom: 8px;">Review any client notes before the session</li>
              <li style="margin-bottom: 8px;">Ensure you have a stable internet connection</li>
              <li style="margin-bottom: 8px;">Find a quiet, private space for conducting the session</li>
            </ul>
          </div>
          
          <div style="margin-top: 30px; text-align: center; background: rgba(124, 152, 133, 0.1); padding: 20px; border-radius: 12px;">
            <p style="color: #64748b; font-size: 16px; margin: 0;">
              If you have any questions or need to reschedule, please contact the MQlinic support team.
            </p>
          </div>
        </div>
        
        <div style="background: linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%); color: white; padding: 25px; text-align: center; font-size: 16px;">
          <p style="margin: 0; font-weight: 600;">© 2024 MQlinic Counseling. All rights reserved.</p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"MQlinic Counseling" <${process.env.EMAIL_FROM}>`,
      to: booking.counselorEmail,
      subject: `New Session Booking - ${booking.user.fullName} | 新課程預約 - ${booking.user.fullName}`,
      html: emailContent,
      headers: {
        'X-Mailer': 'MQlinic Counseling System',
        'X-Priority': '3',
        'X-MSMail-Priority': 'Normal',
        'Importance': 'Normal'
      }
    };

    console.log('Sending counselor notification to:', booking.counselorEmail);
    const result = await transporter.sendMail(mailOptions);
    console.log('Counselor notification email sent successfully:', result.messageId);
  } catch (error) {
    console.error('Error sending counselor notification email:', error);
    throw error;
  }
};

// Send booking confirmation email (before payment)
const sendBookingConfirmationEmail = async (booking) => {
  try {
    const transporter = createTransporter();

    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">Booking Confirmed!</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px;">Your counseling session has been successfully booked.</p>
        </div>
        
        <div style="padding: 30px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Session Details</h2>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <p><strong>Counselor:</strong> ${booking.counselor?.user?.fullName || booking.counselorName || 'Counselor'}</p>
            <p><strong>Date:</strong> ${booking.date.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</p>
            <p><strong>Time:</strong> ${booking.timeSlot}</p>
            <p><strong>Duration:</strong> ${booking.duration} minutes</p>
            <p><strong>Amount:</strong> $${booking.amount.toFixed(2)}</p>
          </div>
          
          <div style="background: #fff3e0; padding: 20px; border-radius: 8px; border-left: 4px solid #ff9800;">
            <h3 style="color: #f57c00; margin-top: 0;">Next Steps</h3>
            <p style="margin-bottom: 15px;">To complete your booking, please proceed with the payment:</p>
            <a href="${process.env.FRONTEND_URL}/payment/${booking._id}" style="background: #2196f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              Complete Payment
            </a>
          </div>
          
          <div style="margin-top: 30px; text-align: center;">
            <p style="color: #666; font-size: 14px;">
              Your session will be confirmed once payment is completed. You will receive a Google Meet link via email after payment.
            </p>
          </div>
        </div>
        
        <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 14px;">
          <p style="margin: 0;">© 2024 Mental Health Counseling. All rights reserved.</p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: booking.user.email,
      subject: 'Booking Confirmed - Complete Your Payment',
      html: emailContent
    };

    await transporter.sendMail(mailOptions);
    console.log('Booking confirmation email sent successfully');
  } catch (error) {
    console.error('Error sending booking confirmation email:', error);
    throw error;
  }
};

// Send cancellation email
const sendCancellationEmail = async (booking) => {
  try {
    const transporter = createTransporter();

    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #f44336; color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">Booking Cancelled</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px;">Your counseling session has been cancelled.</p>
        </div>
        
        <div style="padding: 30px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Cancelled Session Details</h2>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <p><strong>Counselor:</strong> ${booking.counselor?.user?.fullName || booking.counselorName || 'Counselor'}</p>
            <p><strong>Date:</strong> ${booking.date.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</p>
            <p><strong>Time:</strong> ${booking.timeSlot}</p>
            <p><strong>Duration:</strong> ${booking.duration} minutes</p>
            ${booking.cancellationReason ? `<p><strong>Cancellation Reason:</strong> ${booking.cancellationReason}</p>` : ''}
          </div>
          
          <div style="background: #e8f5e8; padding: 20px; border-radius: 8px; border-left: 4px solid #4caf50;">
            <h3 style="color: #2e7d32; margin-top: 0;">What's Next?</h3>
            <p style="margin-bottom: 15px;">You can book a new session at any time:</p>
            <a href="${process.env.FRONTEND_URL}/book" style="background: #4caf50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              Book New Session
            </a>
          </div>
        </div>
        
        <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 14px;">
          <p style="margin: 0;">© 2024 Mental Health Counseling. All rights reserved.</p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: booking.user.email,
      subject: 'Booking Cancelled - Your Counseling Session',
      html: emailContent
    };

    await transporter.sendMail(mailOptions);
    console.log('Cancellation email sent successfully');
  } catch (error) {
    console.error('Error sending cancellation email:', error);
    throw error;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, token) => {
  try {
    const transporter = createTransporter();
    
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    
    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px; font-weight: 700;">Password Reset Request</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.95;">We received a request to reset your password.</p>
        </div>
        
        <div style="padding: 30px; background: #FAF9F6;">
          <h2 style="color: #7C9885; margin-bottom: 20px; font-size: 24px; font-weight: 700;">Reset Your Password</h2>
          
          <div style="background: white; padding: 25px; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 8px 32px rgba(0,0,0,0.1); border: 1px solid rgba(124, 152, 133, 0.1);">
            <p style="margin: 0 0 20px 0; color: #2C3E50; font-size: 16px; line-height: 1.6;">
              Click the button below to reset your password. This link will expire in 15 minutes for security reasons.
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background: linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 12px; display: inline-block; font-weight: 700; font-size: 16px; box-shadow: 0 4px 15px rgba(124, 152, 133, 0.3);">
                Reset Password
              </a>
            </div>
            
            <p style="margin: 20px 0 0 0; color: #64748b; font-size: 14px; line-height: 1.5;">
              If the button doesn't work, you can copy and paste this link into your browser:<br>
              <a href="${resetUrl}" style="color: #7C9885; word-break: break-all;">${resetUrl}</a>
            </p>
          </div>
          
          <div style="background: linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%); padding: 25px; border-radius: 12px; border: 2px solid #FFB74D; box-shadow: 0 4px 15px rgba(255, 183, 77, 0.2);">
            <h3 style="color: #E65100; margin-top: 0; font-size: 20px; font-weight: 700;">Security Notice</h3>
            <ul style="margin: 0; padding-left: 20px; color: #2C3E50; font-size: 16px;">
              <li style="margin-bottom: 8px;">This link will expire in 15 minutes</li>
              <li style="margin-bottom: 8px;">If you didn't request this password reset, please ignore this email</li>
              <li style="margin-bottom: 8px;">Your password will not be changed until you click the link above</li>
              <li style="margin-bottom: 8px;">For security, this link can only be used once</li>
            </ul>
          </div>
          
          <div style="margin-top: 30px; text-align: center; background: rgba(124, 152, 133, 0.1); padding: 20px; border-radius: 12px;">
            <p style="color: #64748b; font-size: 16px; margin: 0;">
              If you're having trouble resetting your password, please contact our support team.
            </p>
          </div>
        </div>
        
        <div style="background: linear-gradient(135deg, #7C9885 0%, #A8B5A0 100%); color: white; padding: 25px; text-align: center; font-size: 16px;">
          <p style="margin: 0; font-weight: 600;">© 2024 MQlinic Counseling. All rights reserved.</p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"MQlinic Counseling" <${process.env.EMAIL_FROM}>`,
      to: email,
      subject: 'Reset Your Password - MQlinic Counseling',
      html: emailContent,
      headers: {
        'X-Mailer': 'MQlinic Counseling System',
        'X-Priority': '3',
        'X-MSMail-Priority': 'Normal',
        'Importance': 'Normal'
      }
    };

    console.log('Sending password reset email to:', email);
    const result = await transporter.sendMail(mailOptions);
    console.log('Password reset email sent successfully:', result.messageId);
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

module.exports = {
  sendPaymentConfirmationEmail,
  sendBookingConfirmationEmail,
  sendCancellationEmail,
  sendPasswordResetEmail,
  sendCounselorNotificationEmail,
  createGoogleCalendarEvent
}; 