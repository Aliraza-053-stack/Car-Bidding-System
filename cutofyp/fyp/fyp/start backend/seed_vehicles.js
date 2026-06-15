import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/user_model.js';
import Vehicle from './models/vehicle_model.js';

const seedData = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/vehicle_bidding_db');
        console.log("Connected to DB");

        // Create a test seller
        const email = 'testseller@example.com';
        const password = 'password123';
        
        let testSeller = await User.findOne({ email });
        
        if (!testSeller) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            
            testSeller = new User({
                name: 'Premium Motors',
                email: email,
                password: hashedPassword,
                role: 'seller',
                isVerified: true,
                contactDetails: {
                    phone: '+1 555-0198',
                    city: 'New York',
                    country: 'USA'
                }
            });
            await testSeller.save();
            console.log("Created test seller account");
        } else {
            console.log("Test seller already exists");
            // Just in case, update the password to ensure it's password123
            const salt = await bcrypt.genSalt(10);
            testSeller.password = await bcrypt.hash(password, salt);
            await testSeller.save();
        }

        const sellerId = testSeller._id;

        // Vehicle data
        const vehicles = [
            {
                make: 'Porsche',
                model: '911 Carrera S',
                year: 2023,
                mileage: 2500,
                engineSize: '3.0L Twin-Turbo Flat-6',
                transmission: 'Automatic',
                condition: 'Used',
                images: ['https://images.unsplash.com/photo-1503376763036-066120622c74?q=80&w=2070&auto=format&fit=crop'],
                price: 135000,
                startingBid: 110000,
                description: 'Immaculate condition Porsche 911 Carrera S. Comes with full service history and remaining factory warranty. Perfect weekend car.',
                status: 'available',
                sellerId
            },
            {
                make: 'Mercedes-Benz',
                model: 'G-Class G63 AMG',
                year: 2024,
                mileage: 500,
                engineSize: '4.0L V8 Biturbo',
                transmission: 'Automatic',
                condition: 'New',
                images: ['https://images.unsplash.com/photo-1520031441872-265e4ff70366?q=80&w=2069&auto=format&fit=crop'],
                price: 195000,
                startingBid: 175000,
                description: 'Brand new G63 AMG in matte black finish. Fully loaded interior with carbon fiber trim and red leather seats.',
                status: 'available',
                sellerId
            },
            {
                make: 'Audi',
                model: 'R8 V10 Performance',
                year: 2022,
                mileage: 8000,
                engineSize: '5.2L V10',
                transmission: 'Automatic',
                condition: 'Used',
                images: ['https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?q=80&w=2069&auto=format&fit=crop'],
                price: 160000,
                startingBid: 140000,
                description: 'Stunning Audi R8 V10 Performance. One of the last naturally aspirated V10 supercars. Excellent condition.',
                status: 'available',
                sellerId
            },
            {
                make: 'BMW',
                model: 'M5 Competition',
                year: 2023,
                mileage: 4500,
                engineSize: '4.4L V8 Twin-Turbo',
                transmission: 'Automatic',
                condition: 'Used',
                images: ['https://images.unsplash.com/photo-1555353540-64fd8b373ca2?q=80&w=2069&auto=format&fit=crop'],
                price: 120000,
                startingBid: 95000,
                description: 'The ultimate driving machine. This M5 Competition produces 617 hp and features the executive package.',
                status: 'available',
                sellerId
            },
            {
                make: 'Ford',
                model: 'Mustang Shelby GT500',
                year: 2021,
                mileage: 12000,
                engineSize: '5.2L Supercharged V8',
                transmission: 'Automatic',
                condition: 'Used',
                images: ['https://images.unsplash.com/photo-1584345604476-8ec5e12e42a5?q=80&w=2070&auto=format&fit=crop'],
                price: 95000,
                startingBid: 75000,
                description: 'Classic American muscle. 760 horsepower of pure excitement. Carbon fiber track pack included.',
                status: 'available',
                sellerId
            },
            {
                make: 'Tesla',
                model: 'Model S Plaid',
                year: 2024,
                mileage: 100,
                engineSize: 'Tri-Motor Electric',
                transmission: 'Automatic',
                condition: 'New',
                images: ['https://images.unsplash.com/photo-1560958089-b8a1929cea89?q=80&w=2071&auto=format&fit=crop'],
                price: 110000,
                startingBid: 85000,
                description: '0-60 in 1.99s. The fastest production car you can buy right now. Delivery miles only.',
                status: 'available',
                sellerId
            },
            {
                make: 'Land Rover',
                model: 'Range Rover Autobiography',
                year: 2023,
                mileage: 15000,
                engineSize: '4.4L V8',
                transmission: 'Automatic',
                condition: 'Used',
                images: ['https://images.unsplash.com/photo-1563720360172-67b8f3dce741?q=80&w=2070&auto=format&fit=crop'],
                price: 145000,
                startingBid: 125000,
                description: 'The pinnacle of luxury SUVs. Fully loaded Autobiography trim with rear seat entertainment and massage seats.',
                status: 'available',
                sellerId
            },
            {
                make: 'Chevrolet',
                model: 'Corvette Z06',
                year: 2024,
                mileage: 200,
                engineSize: '5.5L Flat-Plane Crank V8',
                transmission: 'Automatic',
                condition: 'New',
                images: ['https://images.unsplash.com/photo-1620882650051-fb18e4726ea8?q=80&w=2070&auto=format&fit=crop'],
                price: 155000,
                startingBid: 130000,
                description: 'American supercar that rivals the best from Europe. Screaming 8600 RPM redline. Z07 performance package.',
                status: 'available',
                sellerId
            },
            {
                make: 'McLaren',
                model: '720S',
                year: 2020,
                mileage: 18000,
                engineSize: '4.0L Twin-Turbo V8',
                transmission: 'Automatic',
                condition: 'Used',
                images: ['https://images.unsplash.com/photo-1621644026362-f1559f337f77?q=80&w=2070&auto=format&fit=crop'],
                price: 240000,
                startingBid: 210000,
                description: 'Incredible performance and handling. Carbon fiber monocoque chassis. Finished in Papaya Spark.',
                status: 'available',
                sellerId
            },
            {
                make: 'Ferrari',
                model: 'F8 Tributo',
                year: 2022,
                mileage: 3500,
                engineSize: '3.9L Twin-Turbo V8',
                transmission: 'Automatic',
                condition: 'Used',
                images: ['https://images.unsplash.com/photo-1592198084033-aade902d1aae?q=80&w=2070&auto=format&fit=crop'],
                price: 320000,
                startingBid: 280000,
                description: 'A tribute to the most powerful V8 in Ferrari history. Rosso Corsa exterior with crema interior.',
                status: 'available',
                sellerId
            },
            {
                make: 'Toyota',
                model: 'Land Cruiser LC300',
                year: 2024,
                mileage: 1000,
                engineSize: '3.5L Twin-Turbo V6',
                transmission: 'Automatic',
                condition: 'New',
                images: ['https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=2069&auto=format&fit=crop'],
                price: 110000,
                startingBid: 95000,
                description: 'Legendary reliability meets modern luxury. The all-new LC300 series. Perfect for off-roading or family trips.',
                status: 'available',
                sellerId
            },
            {
                make: 'Nissan',
                model: 'GT-R Nismo',
                year: 2021,
                mileage: 6000,
                engineSize: '3.8L Twin-Turbo V6',
                transmission: 'Automatic',
                condition: 'Used',
                images: ['https://images.unsplash.com/photo-1603513492128-ba7bc9b3e143?q=80&w=2070&auto=format&fit=crop'],
                price: 185000,
                startingBid: 160000,
                description: 'Godzilla in its ultimate form. Extensive carbon fiber bodywork and enhanced aerodynamics.',
                status: 'available',
                sellerId
            }
        ];

        // Ensure auction end time is in the future for all
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + 7);

        for (let v of vehicles) {
            v.auctionEndTime = futureDate;
            const newVehicle = new Vehicle(v);
            await newVehicle.save();
        }

        console.log(`Successfully seeded ${vehicles.length} vehicles!`);
        console.log("-----------------------------------------");
        console.log(`Test User Email: ${email}`);
        console.log(`Test User Password: ${password}`);
        console.log("-----------------------------------------");

        mongoose.disconnect();
    } catch (error) {
        console.error("Seeding error:", error);
        mongoose.disconnect();
    }
};

seedData();
