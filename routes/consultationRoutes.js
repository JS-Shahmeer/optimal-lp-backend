import express from 'express';
import pool from '../config/database.js';
import { sendSubmissionEmails } from '../services/emailService.js';

const router = express.Router();

// Submit consultation form
router.post('/submit-consultation', async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const { client_name, email, phone, service, information } = req.body;

    // Validate required fields
    if (!client_name || !email || !phone || !service || !information) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format',
      });
    }

    // Insert into database
    await connection.execute(
      'INSERT INTO optimal_web_development_lp (client_name, email, phone, service, information) VALUES (?, ?, ?, ?, ?)',
      [client_name, email, phone, service, information]
    );

    // Send emails
    try {
      await sendSubmissionEmails({
        client_name,
        email,
        phone,
        service,
        information,
      });
    } catch (emailError) {
      console.error('Email sending failed, but form was saved:', emailError);
      // Continue even if email fails - form is saved in database
    }

    return res.status(200).json({
      success: true,
      message: 'Consultation request received successfully. We will be in touch soon!',
    });
  } catch (error) {
    console.error('Error submitting consultation:', error.message);
    console.error('Full error:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while processing your request. Please try again.',
      error: error.message, // Include error message for debugging
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// Get all consultations (admin)
router.get('/consultations', async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const [consultations] = await connection.execute(
      'SELECT * FROM optimal_web_development_lp ORDER BY created_at DESC'
    );

    return res.status(200).json({
      success: true,
      data: consultations,
    });
  } catch (error) {
    console.error('Error fetching consultations:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch consultations',
    });
  } finally {
    connection.release();
  }
});

export default router;
