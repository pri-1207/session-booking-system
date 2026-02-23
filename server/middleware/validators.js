const { body, param } = require('express-validator');

exports.registerValidation = [
    body('name').trim().notEmpty().withMessage('Name is required')
        .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
    body('email').trim().notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Valid email required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').notEmpty().withMessage('Role is required')
        .isIn(['customer', 'expert']).withMessage('Role must be customer or expert')
];

exports.loginValidation = [
    body('email').trim().notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Valid email required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required')
];

exports.bookingValidation = [
    body('expertId').notEmpty().withMessage('Expert ID is required')
        .isMongoId().withMessage('Invalid Expert ID'),
    body('date').notEmpty().withMessage('Date is required')
        .matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD'),
    body('timeSlot').trim().notEmpty().withMessage('Time slot is required'),
    body('notes').optional().isLength({ max: 500 }).withMessage('Notes max 500 characters').trim()
];

exports.statusValidation = [
    param('id').isMongoId().withMessage('Invalid booking ID'),
    body('status').notEmpty().withMessage('Status is required')
        .isIn(['pending', 'confirmed', 'completed', 'cancelled']).withMessage('Invalid status')
];

exports.slotValidation = [
    body('date').notEmpty().withMessage('Date is required')
        .matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD'),
    body('slots').isArray({ min: 1 }).withMessage('At least one slot required'),
    body('slots.*').trim().notEmpty().withMessage('Slot time cannot be empty')
];
