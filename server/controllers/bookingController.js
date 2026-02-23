const Booking = require('../models/Booking');
const Expert = require('../models/Expert');

exports.createBooking = async (req, res) => {
    try {
        const { expertId, date, timeSlot, notes } = req.body;

        // Atomically mark slot as booked only if it's currently available
        const updateResult = await Expert.findOneAndUpdate(
            {
                _id: expertId,
                'availability.date': date,
                'availability.slots': { $elemMatch: { time: timeSlot, isBooked: false } }
            },
            {
                $set: { 'availability.$[d].slots.$[s].isBooked': true }
            },
            {
                arrayFilters: [{ 'd.date': date }, { 's.time': timeSlot, 's.isBooked': false }],
                new: true
            }
        );

        if (!updateResult) {
            const expert = await Expert.findById(expertId);
            if (!expert) return res.status(404).json({ success: false, message: 'Expert not found' });

            const daySlots = expert.availability.find(a => a.date === date);
            if (!daySlots) return res.status(400).json({ success: false, message: 'No availability for this date' });

            const slot = daySlots.slots.find(s => s.time === timeSlot);
            if (!slot) return res.status(400).json({ success: false, message: 'Invalid time slot' });

            return res.status(409).json({ success: false, message: 'This slot is already booked' });
        }

        // Create booking record
        const booking = new Booking({
            expert: expertId,
            customer: req.user._id,
            date,
            timeSlot,
            notes: notes || ''
        });

        try {
            await booking.save();
        } catch (saveError) {
            // Rollback slot on save failure
            await Expert.updateOne(
                { _id: expertId },
                { $set: { 'availability.$[d].slots.$[s].isBooked': false, 'availability.$[d].slots.$[s].bookedBy': null } },
                { arrayFilters: [{ 'd.date': date }, { 's.time': timeSlot }] }
            );

            if (saveError.code === 11000) {
                return res.status(409).json({ success: false, message: 'Slot just booked by another user' });
            }
            throw saveError;
        }

        // Link booking to slot
        await Expert.updateOne(
            { _id: expertId },
            { $set: { 'availability.$[d].slots.$[s].bookedBy': booking._id } },
            { arrayFilters: [{ 'd.date': date }, { 's.time': timeSlot }] }
        );

        // Real-time update
        const io = req.app.get('io');
        if (io) {
            io.emit('slotBooked', { expertId, date, timeSlot, isBooked: true });
        }

        // Populate for response
        const populated = await Booking.findById(booking._id)
            .populate({ path: 'expert', populate: { path: 'user', select: 'name email' } })
            .populate('customer', 'name email phone');

        res.status(201).json({ success: true, message: 'Booking created successfully!', data: populated });
    } catch (error) {
        console.error('createBooking error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to create booking' });
    }
};

exports.updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        ).populate({ path: 'expert', populate: { path: 'user', select: 'name' } })
            .populate('customer', 'name email phone');

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        // Free slot on cancellation
        if (status === 'cancelled') {
            await Expert.updateOne(
                { _id: booking.expert._id },
                { $set: { 'availability.$[d].slots.$[s].isBooked': false, 'availability.$[d].slots.$[s].bookedBy': null } },
                { arrayFilters: [{ 'd.date': booking.date }, { 's.time': booking.timeSlot }] }
            );

            const io = req.app.get('io');
            if (io) {
                io.emit('slotBooked', {
                    expertId: booking.expert._id.toString(),
                    date: booking.date,
                    timeSlot: booking.timeSlot,
                    isBooked: false
                });
            }
        }

        const io = req.app.get('io');
        if (io) {
            io.emit('bookingStatusUpdated', { bookingId: booking._id, status });
        }

        res.json({ success: true, message: 'Status updated', data: booking });
    } catch (error) {
        console.error('updateBookingStatus error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to update status' });
    }
};

// Customer: get my bookings
exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ customer: req.user._id })
            .populate({ path: 'expert', populate: { path: 'user', select: 'name email' } })
            .sort({ createdAt: -1 })
            .lean();

        res.json({ success: true, data: bookings });
    } catch (error) {
        console.error('getMyBookings error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to fetch bookings' });
    }
};

// Expert: get bookings for my sessions
exports.getExpertBookings = async (req, res) => {
    try {
        const expert = await Expert.findOne({ user: req.user._id });
        if (!expert) {
            return res.status(404).json({ success: false, data: [] });
        }

        const bookings = await Booking.find({ expert: expert._id })
            .populate('customer', 'name email phone')
            .sort({ date: 1, timeSlot: 1 })
            .lean();

        res.json({ success: true, data: bookings });
    } catch (error) {
        console.error('getExpertBookings error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to fetch bookings' });
    }
};
