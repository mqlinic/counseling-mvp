<<<<<<< HEAD
# MQlinic - Mental Health Counseling Website

A comprehensive mental health counseling platform that allows users to book sessions with licensed counselors, process payments through Stripe, and receive meeting links via email.

## Features

### For Users
- **User Registration & Authentication**: Secure user accounts with JWT authentication
- **Counselor Discovery**: Browse and filter counselors by specialization, rating, and availability
- **Session Booking**: Book appointments with preferred counselors
- **Secure Payments**: Integrated Stripe payment processing
- **Email Notifications**: Automatic receipt and Google Meet link delivery
- **Session Management**: View, cancel, and manage bookings
- **Responsive Design**: Mobile-friendly interface

### For Counselors
- **Profile Management**: Create and update professional profiles
- **Availability Settings**: Set working hours and availability
- **Session Management**: View and confirm bookings
- **Rating System**: Receive and display client ratings

### Technical Features
- **Full-Stack Application**: React frontend with Node.js/Express backend
- **Database**: MongoDB with Mongoose ODM
- **Payment Processing**: Stripe integration with webhooks
- **Email Service**: Nodemailer with Gmail SMTP
- **Security**: JWT authentication, input validation, rate limiting
- **Real-time Updates**: WebSocket support for live notifications

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Stripe** - Payment processing
- **Nodemailer** - Email service
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Stripe Elements** - Payment UI
- **React DatePicker** - Date selection
- **React Toastify** - Notifications
- **Styled Components** - CSS-in-JS

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MongoDB** (local or cloud instance)
- **Stripe Account** (for payment processing)
- **Gmail Account** (for email notifications)

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd mental-counseling-website
```

### 2. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/counseling-website

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Email Configuration (Gmail)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password_here
EMAIL_FROM=your_email@gmail.com

# JWT Secret
JWT_SECRET=your_jwt_secret_key_here

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### 4. Stripe Setup

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from the Stripe Dashboard
3. Set up webhooks for payment events:
   - Go to Stripe Dashboard > Webhooks
   - Add endpoint: `http://localhost:5000/api/payments/webhook`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`

### 5. Gmail Setup

1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security > 2-Step Verification > App passwords
   - Generate a new app password for "Mail"
3. Use the app password in your `.env` file

### 6. Database Setup

Make sure MongoDB is running. For local development:

```bash
# Start MongoDB (if using local installation)
mongod
```

## Running the Application

### Development Mode

```bash
# Start the backend server
npm run dev

# In a new terminal, start the frontend
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Production Mode

```bash
# Build the frontend
npm run build

# Start the production server
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password

### Counselors
- `GET /api/counselors` - Get all counselors
- `GET /api/counselors/:id` - Get counselor details
- `GET /api/counselors/:id/availability` - Get counselor availability
- `POST /api/counselors` - Create counselor profile
- `PUT /api/counselors/:id` - Update counselor profile

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get user's bookings
- `GET /api/bookings/:id` - Get booking details
- `PUT /api/bookings/:id/cancel` - Cancel booking
- `PUT /api/bookings/:id/confirm` - Confirm booking (counselor)

### Payments
- `POST /api/payments/create-payment-intent` - Create payment intent
- `POST /api/payments/confirm-payment` - Confirm payment
- `POST /api/payments/webhook` - Stripe webhook handler
- `POST /api/payments/refund` - Process refund

## Database Schema

### User Model
- Basic user information (name, email, phone, password)
- Role-based access (user, counselor, admin)
- Account status and timestamps

### Counselor Model
- Professional information (specialization, experience, education)
- License details and hourly rates
- Availability schedule
- Rating system

### Booking Model
- Session details (date, time, duration)
- Payment information
- Status tracking
- Meeting links

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for password security
- **Input Validation**: Express-validator for data validation
- **Rate Limiting**: Protection against brute force attacks
- **CORS Configuration**: Cross-origin resource sharing setup
- **Helmet**: Security headers middleware
- **Environment Variables**: Secure configuration management

## Deployment

### Heroku Deployment

1. Create a Heroku account and install Heroku CLI
2. Create a new Heroku app
3. Set up environment variables in Heroku dashboard
4. Deploy using Git:

```bash
heroku create your-app-name
git push heroku main
```

### Environment Variables for Production

Make sure to set these in your production environment:
- `MONGODB_URI` - Production MongoDB connection string
- `STRIPE_SECRET_KEY` - Production Stripe secret key
- `STRIPE_PUBLISHABLE_KEY` - Production Stripe publishable key
- `JWT_SECRET` - Strong JWT secret
- `EMAIL_USER` - Production email account
- `EMAIL_PASS` - Production email password

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation

## Acknowledgments

- Stripe for payment processing
- MongoDB for database
- React community for the amazing ecosystem
- All contributors and testers

---

**Note**: This is a demonstration project. For production use, ensure all security measures are properly implemented and tested. 
=======
# counseling-mvp
>>>>>>> origin/main
