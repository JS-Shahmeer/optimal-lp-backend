# Backend Setup Instructions

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MySQL database access (already configured in `.env`)

## Installation

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Variables**
   The `.env` file is already configured with your credentials:
   - Microsoft Graph API credentials for email
   - MySQL database connection details
   - Server port and frontend URL

## Running the Backend

### Development Mode
```bash
npm run dev
```
The server will start on `http://localhost:5000`

### Production Mode
```bash
npm start
```

## API Endpoints

### 1. Submit Consultation Form
**POST** `/api/submit-consultation`

**Request Body:**
```json
{
  "client_name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "service": "Website Design & Development",
  "information": "Tell us about your project..."
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Consultation request received successfully. We will be in touch soon!"
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Error message"
}
```

### 2. Get All Consultations (Admin)
**GET** `/api/consultations`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "client_name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "service": "Website Design & Development",
      "information": "Project details...",
      "created_at": "2026-08-14T10:30:00.000Z",
      "status": "new"
    }
  ]
}
```

### 3. Health Check
**GET** `/health`

**Response:**
```json
{
  "status": "OK",
  "message": "Server is running"
}
```

## Database

### Table: `optimal_web_development_lp`

The table is automatically created on first server start with the following structure:

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | Auto-increment ID |
| client_name | VARCHAR(255) | Client's full name |
| email | VARCHAR(255) | Client's email |
| phone | VARCHAR(20) | Client's phone number |
| service | VARCHAR(255) | Selected service |
| information | LONGTEXT | Project information |
| created_at | TIMESTAMP | Submission timestamp |
| status | ENUM | Status: new, contacted, archived |

## Email Service

### How It Works
1. When a form is submitted, two emails are sent:
   - **User Email**: Confirmation to the user who submitted the form
   - **Admin Email**: Notification to `sales@optimal-itsolutions.com`

2. Emails are sent using Microsoft Graph API
3. If email sending fails, the form data is still saved in the database

### Email Templates
- **User Email**: Confirmation message with service details
- **Admin Email**: Contains full submission details for review

## Troubleshooting

### Server Won't Start
- Check if port 5000 is already in use
- Verify MySQL credentials in `.env`
- Ensure Node.js is installed: `node --version`

### Database Connection Error
- Verify MySQL credentials are correct
- Check if the database server is accessible
- Ensure `u273509482_optimal_db` database exists

### Email Not Sending
- Verify Microsoft Graph API credentials
- Check if the app has `Mail.Send` permission in Azure
- Check server logs for specific error messages

### CORS Error
- Frontend URL must be added to CORS origins
- Default is `http://localhost:5173` (Vite dev server)
- Update in `server.js` if needed

## Frontend Integration

The frontend (`src/components/site/ConsultForm.jsx`) automatically:
1. Sends form data to the backend API
2. Shows loading state while submitting
3. Displays SweetAlert2 modal for success/error
4. Resets the form on successful submission

## Security Notes

⚠️ **Important:**
- Never commit `.env` file to version control
- Use environment variables for sensitive data
- The `.env` file contains secrets - keep it private
- In production, use secure environment variable management
