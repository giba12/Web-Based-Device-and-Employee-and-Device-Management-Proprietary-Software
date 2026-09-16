
import mongoose from "mongoose";

export const connectDB = async () => {
    try{
        const conn = await mongoose.connect(!!!!!!!) 
        console.log(`MongoDB connected: ${conn.connection.host}`)
    } catch(error){ 
        console.log("Error connecting to mongoDB: ", error)
        process.exit(1)
    }
}
export default connectDB;