import mongoose from "mongoose";
import { MONGO_URI } from "../constants/env.js";

export const connectToDb = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Successfully connected to database!");
  } catch (error) {
    console.log(`DB connection error: `, error);
    process.exit(1);
  }
};
