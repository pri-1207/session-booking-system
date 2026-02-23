const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema({
    time: { type: String, required: true },
    isBooked: { type: Boolean, default: false },
    bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null }
}, { _id: false });

const availabilitySchema = new mongoose.Schema({
    date: { type: String, required: true },
    slots: [timeSlotSchema]
}, { _id: false });

const expertSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    category: { type: String, required: true, trim: true },
    experience: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    bio: { type: String, default: '' },
    specializations: [{ type: String }],
    hourlyRate: { type: Number, required: true, min: 0 },
    availability: [availabilitySchema],
    totalSessions: { type: Number, default: 0 }
}, { timestamps: true });

expertSchema.index({ category: 1 });
expertSchema.index({ 'availability.date': 1 });

module.exports = mongoose.model('Expert', expertSchema);
