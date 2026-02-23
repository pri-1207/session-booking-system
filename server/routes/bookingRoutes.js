const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { auth, requireRole } = require('../middleware/auth');
const { bookingValidation, statusValidation } = require('../middleware/validators');
const handleValidation = require('../middleware/handleValidation');

// Customer
router.post('/', auth, requireRole('customer'), bookingValidation, handleValidation, bookingController.createBooking);
router.get('/my', auth, requireRole('customer'), bookingController.getMyBookings);

// Expert
router.get('/expert', auth, requireRole('expert'), bookingController.getExpertBookings);
router.patch('/:id/status', auth, requireRole('expert'), statusValidation, handleValidation, bookingController.updateBookingStatus);

module.exports = router;
