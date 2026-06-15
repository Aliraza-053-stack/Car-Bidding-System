// config/db.js
import mongoose from 'mongoose';
import { exec } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

// Create __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const connectDB = async () => {
    try {
        // Use local MongoDB if cloud connection fails or by default for development
        const mongoURI = 'mongodb://127.0.0.1:27017/vehicle_bidding_db'; 
        // const mongoURI = 'mongodb+srv://faheem774:faheem786@cluster0.xfz6j.mongodb.net/';
        await mongoose.connect(mongoURI);
        console.log('Connected to MongoDB successfully');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        process.exit(1); // Exit process with failure
    }
};

// Function to download (backup) the MongoDB database
const downloadDatabase = async () => {
    try {
        const host = 'cluster0.yir2l.mongodb.net'; // MongoDB host
        const dbName = 'test'; // Replace with your database name
        const username = 'mhasnain'; // MongoDB username
        const password = 'hasnain800'; // MongoDB password
        const outputPath = path.join(__dirname, 'backup'); // Directory for backup

        // Construct the `mongodump` command
        const command = `mongodump --uri="mongodb+srv://${username}:${password}@${host}/${dbName}" --out=${outputPath}`;

        console.log('Starting database backup...');
        exec(command, (error, stdout, stderr) => {
            if (error) {
                console.error('Error during database backup:', error.message);
                return;
            }
            if (stderr) {
                console.error('Database backup stderr:', stderr);
                return;
            }
            console.log('Database backup completed successfully!');
            console.log(stdout);
        });
    } catch (error) {
        console.error('Error in downloadDatabase function:', error);
    }
};

export { connectDB, downloadDatabase };
