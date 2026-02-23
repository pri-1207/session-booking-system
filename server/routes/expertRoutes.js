const express = require('express');
const router = express.Router();
const expertController = require('../controllers/expertController');
const { auth, requireRole } = require('../middleware/auth');
const { slotValidation } = require('../middleware/validators');
const handleValidation = require('../middleware/handleValidation');

// Public
router.get('/', expertController.getExperts);
router.get('/me', auth, requireRole('expert'), expertController.getMyProfile);
router.get('/:id', expertController.getExpertById);

// Expert only
router.put('/me/profile', auth, requireRole('expert'), expertController.updateMyProfile);
router.put('/me/slots', auth, requireRole('expert'), slotValidation, handleValidation, expertController.updateSlots);

module.exports = router;
