const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    expert: { type: mongoose.Schema.Types.ObjectId, ref: 'Expert', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    notes: { type: String, default: '', trim: true, maxlength: 500 },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'completed', 'cancelled'],
        default: 'pending'
    }
}, { timestamps: true });

bookingSchema.index({ customer: 1 });
bookingSchema.index({ expert: 1, date: 1, timeSlot: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);
