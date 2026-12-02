
import mongoose from "mongoose";
import dns from "node:dns";

const connectDB = async () => {
    try {
        // Apply DNS workaround after dotenv has loaded .env
        if (process.env.NODE_ENV === "development") {
            dns.setServers(["8.8.8.8", "8.8.4.4"]);
        }

        const conn = await mongoose.connect(process.env.MONGODB_URI);

        console.log(`MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB connection failed: ${error.message}`);
        process.exit(1);
    }
};

export default connectDB;
