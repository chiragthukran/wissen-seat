require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const { addDays, startOfDay } = require('date-fns');
const User = require('../models/User');
const Holiday = require('../models/Holiday');
const FloaterPool = require('../models/FloaterPool');

const INDIAN_NAMES = [
    'Arjun Sharma', 'Priya Patel', 'Ravi Kumar', 'Sneha Reddy',
    'Vikram Singh', 'Ananya Gupta', 'Karthik Nair', 'Divya Iyer',
    'Rahul Verma', 'Meera Joshi', 'Aditya Rao', 'Pooja Deshmukh',
    'Siddharth Pillai', 'Neha Kapoor', 'Rohan Malhotra', 'Ishita Banerjee',
    'Amit Tiwari', 'Swati Menon', 'Harsh Agarwal', 'Kavya Srinivasan',
    'Nikhil Pandey', 'Ritu Saxena', 'Gaurav Mishra', 'Anushka Chopra',
    'Varun Hegde', 'Shruti Naik', 'Akash Das', 'Tanvi Bhat',
    'Deepak Kulkarni', 'Pallavi Shetty', 'Manish Dwivedi', 'Nandini Ghosh',
    'Suresh Babu', 'Lakshmi Narayan', 'Tarun Mehta', 'Anjali Subramaniam',
    'Pranav Jain', 'Revathi Krishnan', 'Mayank Goyal', 'Sowmya Venkat',
    'Kunal Chauhan', 'Bhavya Thakur', 'Sanjay Patil', 'Archana Murthy',
    'Vishal Dubey', 'Geeta Rana', 'Ajay Bhandari', 'Madhuri Kamat',
    'Pankaj Ojha', 'Hema Sundaram', 'Rajesh Gowda', 'Suma Prasad',
    'Vijay Shankar', 'Rekha Mohan', 'Girish Kini', 'Sangeetha Raman',
    'Naveen Shetty', 'Anusha Pai', 'Mohan Rao', 'Deepika Hegde',
    'Sachin Patkar', 'Vandana Sinha', 'Uday Kiran', 'Lavanya Menon',
    'Ramesh Garg', 'Sunita Khanna', 'Prakash Choudhary', 'Mamta Kulkarni',
    'Abhishek Roy', 'Smita Pawar', 'Tushar Wagh', 'Namrata Deshpande',
    'Ganesh Bhatt', 'Padma Iyengar', 'Hemant Jha', 'Shobha Kamath',
    'Kishore Shetty', 'Jyoti Ambani', 'Mahesh Bora', 'Lata Nagaraj'
];

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB for seeding');
    } catch (err) {
        console.error('❌ MongoDB connection error:', err.message);
        process.exit(1);
    }
};

const seedUsers = async () => {
    await User.deleteMany({});
    console.log('🗑️  Cleared existing users');

    const users = [];

    // Create 80 employees (10 squads × 8 members)
    let nameIndex = 0;
    for (let squad = 1; squad <= 10; squad++) {
        const batch = squad <= 5 ? 1 : 2;
        for (let member = 0; member < 8; member++) {
            const userIndex = (squad - 1) * 8 + member;
            const empNum = String(userIndex + 1).padStart(3, '0');
            const seatOffset = batch === 1
                ? userIndex + 1                   // Batch 1: seats 1-40
                : (squad - 6) * 8 + member + 11;  // Batch 2: seats 11-50

            users.push({
                name: INDIAN_NAMES[nameIndex] || `Employee ${empNum}`,
                email: `wis${empNum}@wissen.com`,
                password: 'Password@123',
                employeeId: `WIS${empNum}`,
                squad,
                batch,
                assignedSeatNumber: Math.min(seatOffset, 50),
                role: 'employee'
            });
            nameIndex++;
        }
    }

    // Create admin user
    users.push({
        name: 'Admin User',
        email: 'admin@wissen.com',
        password: 'Admin@123',
        employeeId: 'WISADMIN',
        squad: 1,
        batch: 1,
        assignedSeatNumber: 1,
        role: 'admin'
    });

    for (const userData of users) {
        await User.create(userData);
    }
    console.log(`✅ Created ${users.length} users (80 employees + 1 admin)`);
};

const seedHolidays = async () => {
    await Holiday.deleteMany({});
    console.log('🗑️  Cleared existing holidays');

    const holidays = [
        { date: new Date('2025-01-26'), name: 'Republic Day', type: 'national' },
        { date: new Date('2025-03-14'), name: 'Holi', type: 'national' },
        { date: new Date('2025-04-14'), name: 'Ambedkar Jayanti', type: 'national' },
        { date: new Date('2025-04-18'), name: 'Good Friday', type: 'national' },
        { date: new Date('2025-05-01'), name: 'May Day', type: 'national' },
        { date: new Date('2025-08-15'), name: 'Independence Day', type: 'national' },
        { date: new Date('2025-10-02'), name: 'Gandhi Jayanti', type: 'national' },
        { date: new Date('2025-10-20'), name: 'Diwali', type: 'national' },
        { date: new Date('2025-11-01'), name: 'Kannada Rajyotsava', type: 'national' },
        { date: new Date('2025-11-05'), name: 'Diwali Holiday', type: 'optional' },
        { date: new Date('2025-12-25'), name: 'Christmas', type: 'national' },
        { date: new Date('2026-01-26'), name: 'Republic Day', type: 'national' },
        { date: new Date('2026-03-10'), name: 'Holi', type: 'national' },
        { date: new Date('2026-08-15'), name: 'Independence Day', type: 'national' },
        { date: new Date('2026-10-02'), name: 'Gandhi Jayanti', type: 'national' },
        { date: new Date('2026-11-01'), name: 'Kannada Rajyotsava', type: 'national' },
        { date: new Date('2026-12-25'), name: 'Christmas', type: 'national' },
    ];

    await Holiday.insertMany(holidays);
    console.log(`✅ Created ${holidays.length} holidays`);
};

const seedFloaterPools = async () => {
    await FloaterPool.deleteMany({});
    console.log('🗑️  Cleared existing floater pools');

    const pools = [];
    const today = startOfDay(new Date());
    for (let i = 0; i < 60; i++) {
        pools.push({
            date: addDays(today, i),
            totalFloaters: 10,
            bookedFloaters: 0,
            availableFloaters: 10
        });
    }

    await FloaterPool.insertMany(pools);
    console.log(`✅ Created floater pools for next 60 days`);
};

const seed = async () => {
    await connectDB();
    console.log('\n🌱 Starting seed process...\n');
    await seedUsers();
    await seedHolidays();
    await seedFloaterPools();
    console.log('\n✅ Seed completed successfully!\n');
    console.log('📧 Admin: admin@wissen.com / Admin@123');
    console.log('📧 Employee (Batch 1): wis001@wissen.com / Password@123');
    console.log('📧 Employee (Batch 2): wis041@wissen.com / Password@123');
    await mongoose.connection.close();
    process.exit(0);
};

seed().catch(err => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
});
