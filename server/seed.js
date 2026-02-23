require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Expert = require('./models/Expert');
const Booking = require('./models/Booking');

const generateSlots = () => {
    return ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
        '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM']
        .map(time => ({ time, isBooked: false, bookedBy: null }));
};

const generateAvailability = () => {
    const avail = [];
    const today = new Date();
    for (let i = 1; i <= 14; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        if (d.getDay() === 0) continue; // skip Sundays
        avail.push({ date: d.toISOString().split('T')[0], slots: generateSlots() });
    }
    return avail;
};

const experts = [
    { name: 'Dr. Sarah Chen', email: 'sarah@expert.com', category: 'AI & Machine Learning', experience: 12, rating: 4.9, bio: 'Leading AI researcher with 12 years in deep learning, computer vision, and NLP. Published 45+ papers at top conferences.', specializations: ['Deep Learning', 'Computer Vision', 'NLP'], hourlyRate: 150, totalSessions: 340 },
    { name: 'James Rodriguez', email: 'james@expert.com', category: 'Web Development', experience: 8, rating: 4.7, bio: 'Full-stack developer specializing in React and Node.js. Google Developer Expert and AWS Solutions Architect.', specializations: ['React', 'Node.js', 'AWS', 'System Design'], hourlyRate: 120, totalSessions: 520 },
    { name: 'Dr. Priya Sharma', email: 'priya@expert.com', category: 'Data Science', experience: 10, rating: 4.8, bio: 'Data Science lead with expertise in statistical modeling and big data analytics for major enterprises.', specializations: ['Statistics', 'Python', 'Big Data'], hourlyRate: 130, totalSessions: 280 },
    { name: 'Michael Thompson', email: 'michael@expert.com', category: 'Cloud & DevOps', experience: 9, rating: 4.6, bio: 'Cloud architect specializing in Kubernetes, Terraform, and CI/CD pipelines for high-scale systems.', specializations: ['Kubernetes', 'Docker', 'Terraform', 'CI/CD'], hourlyRate: 140, totalSessions: 190 },
    { name: 'Emily Watson', email: 'emily@expert.com', category: 'UI/UX Design', experience: 7, rating: 4.8, bio: 'Award-winning designer bridging aesthetics and functionality. Previously led design at Airbnb and Figma.', specializations: ['Figma', 'User Research', 'Design Systems'], hourlyRate: 110, totalSessions: 310 },
    { name: 'Dr. Alex Kim', email: 'alex@expert.com', category: 'Cybersecurity', experience: 14, rating: 4.9, bio: 'Cybersecurity expert with 14 years in pen testing and security architecture for government and finance.', specializations: ['Penetration Testing', 'Security Architecture', 'Compliance'], hourlyRate: 160, totalSessions: 150 },
    { name: 'Lisa Park', email: 'lisa@expert.com', category: 'Mobile Development', experience: 6, rating: 4.5, bio: 'Mobile specialist with 12 published apps and 5M+ downloads. Flutter GDE focused on performant mobile UX.', specializations: ['React Native', 'Flutter', 'iOS', 'Android'], hourlyRate: 115, totalSessions: 230 },
    { name: 'David Okonkwo', email: 'david@expert.com', category: 'Blockchain', experience: 5, rating: 4.4, bio: 'Blockchain developer and Web3 consultant. Audited smart contracts worth $500M+ in total value locked.', specializations: ['Solidity', 'Smart Contracts', 'DeFi', 'Web3'], hourlyRate: 135, totalSessions: 120 },
    { name: 'Dr. Anna Petrova', email: 'anna@expert.com', category: 'AI & Machine Learning', experience: 11, rating: 4.7, bio: 'NLP researcher specializing in large language models and conversational AI for enterprise clients.', specializations: ['NLP', 'LLMs', 'Conversational AI'], hourlyRate: 145, totalSessions: 200 },
    { name: 'Ryan Mitchell', email: 'ryan@expert.com', category: 'Web Development', experience: 10, rating: 4.6, bio: 'Backend specialist in microservices and distributed systems. Scaled systems to 100K+ concurrent users.', specializations: ['Microservices', 'Go', 'PostgreSQL', 'gRPC'], hourlyRate: 125, totalSessions: 380 },
];

const seedDB = async () => {
    try {
        await connectDB();

        await Booking.deleteMany({});
        await Expert.deleteMany({});
        await User.deleteMany({});
        console.log('Cleared existing data');

        // Create a demo customer
        const customer = await User.create({
            name: 'Demo Customer', email: 'customer@demo.com', password: 'password123', phone: '+1234567890', role: 'customer'
        });
        console.log('Created demo customer: customer@demo.com / password123');

        // Create expert users and profiles
        for (const exp of experts) {
            const user = await User.create({
                name: exp.name, email: exp.email, password: 'password123', role: 'expert'
            });

            await Expert.create({
                user: user._id,
                category: exp.category,
                experience: exp.experience,
                rating: exp.rating,
                bio: exp.bio,
                specializations: exp.specializations,
                hourlyRate: exp.hourlyRate,
                totalSessions: exp.totalSessions,
                availability: generateAvailability()
            });
        }

        console.log(`Seeded ${experts.length} experts with availability`);
        console.log('\nDemo accounts:');
        console.log('  Customer: customer@demo.com / password123');
        console.log('  Expert:   sarah@expert.com / password123');
        console.log('  (All experts use password: password123)');
        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error.message);
        process.exit(1);
    }
};

seedDB();
