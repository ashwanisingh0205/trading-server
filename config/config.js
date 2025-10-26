import mongoose from "mongoose";

const connectDB=async(uri)=>{
    await mongoose.connect(uri,{ dbName: "trading_db", maxPoolSize: 20, serverSelectionTimeoutMS: 10000 });
    console.log("Connected to MongoDB");
}

export default connectDB;