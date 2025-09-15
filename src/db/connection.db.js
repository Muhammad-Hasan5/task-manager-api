import mongoose from "mongoose";

const connectDB = async (connection_url) => {
    try {
        await mongoose.connect(connection_url);
        console.log("✅ db connected");
    } catch (error) {
        console.error("❌ not connected", error);
    }
};

export default connectDB;
