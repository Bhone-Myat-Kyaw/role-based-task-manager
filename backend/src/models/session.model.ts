import mongoose from "mongoose";
import { thirtyDaysFromNow } from "../utils/date.js";

export interface SessionDocument extends mongoose.Document {
  userId: mongoose.Types.ObjectId;
  createdAt: Date;
  expiresAt: Date;
  userAgent?: string | undefined;
}

const sessionSchema = new mongoose.Schema<SessionDocument>({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true,
    ref: "User",
  },
  createdAt: {
    type: Date,
    required: true,
    default: Date.now(),
  },
  expiresAt: {
    type: Date,
    required: true,
    default: thirtyDaysFromNow(),
  },
  userAgent: {
    type: String,
  },
});

const SessionModel = mongoose.model("Session", sessionSchema);

export default SessionModel;
