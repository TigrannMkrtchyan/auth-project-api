import mongoose from "mongoose";
import { config } from "./constants/env";
import logger from "./logger";
import { mongoURI } from "./helpers/mongo";

export const connectDatabase = async (): Promise<void> => {
  const uri = mongoURI()
  if (!uri) process.exit(1);

  try {
    await mongoose.connect(uri);
    logger.info("Connected to MongoDB");
    console.log(uri)
  } catch (error) {
    logger.error("Failed to connect to MongoDB", { error });
    process.exit(1);
  }
}
