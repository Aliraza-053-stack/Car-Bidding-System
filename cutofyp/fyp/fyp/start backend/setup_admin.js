import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/user_model.js';

// Connection String from the project or default local
mongoose.connect('mongodb://127.0.0.1:27017/vehicle_bidding_db', {
}).then(async () => {
    console.log("Connected to DB");
    let admin = await User.findOne({ email: 'azam2004c@gmail.com' });
    if (admin) {
        console.log("Admin exists, resetting password...");
        const salt = await bcrypt.genSalt(10);
        admin.password = await bcrypt.hash('admin123', salt);
        await admin.save();
        console.log("Admin password reset successfully.");
        console.log("Email: azam2004c@gmail.com");
        console.log("Password: admin123");
    } else {
        console.log("Admin not found.");
    }
    mongoose.disconnect();
}).catch(err => {
    console.log("Error:", err);
    mongoose.disconnect();
});
