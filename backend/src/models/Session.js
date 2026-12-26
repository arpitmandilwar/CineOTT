import mongoose from "mongoose";

// One document per active login, so logout really ends the session
const sessionSchema = new mongoose.Schema({
  jti: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default mongoose.model("Session", sessionSchema);