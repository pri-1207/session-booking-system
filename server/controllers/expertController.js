const Expert = require('../models/Expert');

exports.getExperts = async (req, res) => {
    try {
        const { page = 1, limit = 8, search = '', category = '' } = req.query;
        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.max(1, Math.min(50, parseInt(limit)));

        const filter = {};
        if (category && category !== 'all') filter.category = category;

        // Build pipeline to join with User for name search
        const pipeline = [
            { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'userInfo' } },
            { $unwind: '$userInfo' },
            { $addFields: { name: '$userInfo.name', email: '$userInfo.email' } }
        ];

        if (search) {
            pipeline.push({ $match: { name: { $regex: search, $options: 'i' } } });
        }
        if (category && category !== 'all') {
            pipeline.push({ $match: { category } });
        }

        pipeline.push(
            { $project: { availability: 0, 'userInfo.password': 0 } },
            { $sort: { rating: -1 } }
        );

        // Count total
        const countPipeline = [...pipeline, { $count: 'total' }];
        const countResult = await Expert.aggregate(countPipeline);
        const total = countResult[0]?.total || 0;

        // Paginate
        pipeline.push({ $skip: (pageNum - 1) * limitNum }, { $limit: limitNum });
        const experts = await Expert.aggregate(pipeline);
        const categories = await Expert.distinct('category');

        res.json({
            success: true,
            data: experts,
            pagination: { current: pageNum, pages: Math.ceil(total / limitNum), total, limit: limitNum },
            categories
        });
    } catch (error) {
        console.error('getExperts error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to fetch experts' });
    }
};

exports.getExpertById = async (req, res) => {
    try {
        const expert = await Expert.findById(req.params.id).populate('user', 'name email phone').lean();
        if (!expert) {
            return res.status(404).json({ success: false, message: 'Expert not found' });
        }
        res.json({ success: true, data: expert });
    } catch (error) {
        console.error('getExpertById error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to fetch expert' });
    }
};

// Expert adds/updates availability slots
exports.updateSlots = async (req, res) => {
    try {
        const { date, slots } = req.body;
        const expert = await Expert.findOne({ user: req.user._id });
        if (!expert) {
            return res.status(404).json({ success: false, message: 'Expert profile not found' });
        }

        const existingDate = expert.availability.find(a => a.date === date);
        if (existingDate) {
            // Merge new slots (don't overwrite already-booked ones)
            const bookedTimes = existingDate.slots.filter(s => s.isBooked).map(s => s.time);
            const newSlots = slots
                .filter(time => !bookedTimes.includes(time))
                .map(time => ({ time, isBooked: false, bookedBy: null }));
            const keptSlots = existingDate.slots.filter(s => s.isBooked);
            existingDate.slots = [...keptSlots, ...newSlots];
        } else {
            expert.availability.push({
                date,
                slots: slots.map(time => ({ time, isBooked: false, bookedBy: null }))
            });
        }

        // Sort availability by date
        expert.availability.sort((a, b) => a.date.localeCompare(b.date));
        await expert.save();

        res.json({ success: true, message: 'Slots updated', data: expert });
    } catch (error) {
        console.error('updateSlots error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to update slots' });
    }
};

// Expert gets their own profile
exports.getMyProfile = async (req, res) => {
    try {
        let expert = await Expert.findOne({ user: req.user._id }).populate('user', 'name email phone');
        if (!expert) {
            // Auto-create expert profile if doesn't exist
            expert = await Expert.create({
                user: req.user._id,
                category: 'General',
                experience: 0,
                hourlyRate: 50,
                bio: '',
                specializations: []
            });
            expert = await Expert.findById(expert._id).populate('user', 'name email phone');
        }
        res.json({ success: true, data: expert });
    } catch (error) {
        console.error('getMyProfile error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to fetch profile' });
    }
};

// Expert updates their profile
exports.updateMyProfile = async (req, res) => {
    try {
        const { category, experience, bio, specializations, hourlyRate } = req.body;
        const expert = await Expert.findOneAndUpdate(
            { user: req.user._id },
            { category, experience, bio, specializations, hourlyRate },
            { new: true, runValidators: true }
        ).populate('user', 'name email phone');

        if (!expert) {
            return res.status(404).json({ success: false, message: 'Expert profile not found' });
        }

        res.json({ success: true, message: 'Profile updated', data: expert });
    } catch (error) {
        console.error('updateMyProfile error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to update profile' });
    }
};
