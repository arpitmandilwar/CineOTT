import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { authConfig } from "./src/config/auth.js";

const PORT = process.env.PORT || 5000;

app.listen(PORT, (error) => {
  if (error) {
    console.error("Server failed to start:", error.message);
    process.exit(1);
  }
  console.log(`API running on port ${PORT}`);
  if (process.env.NODE_ENV === "production" && !process.env.SITE_URL) {
    console.warn("SITE_URL is not set: admin login from a separate site and SEO links will be wrong");
  }
  if (!authConfig().ready) {
    console.warn("Admin login is OFF: check ADMIN_EMAIL, ADMIN_PASSWORD_HASH and JWT_SECRET (32+ characters)");
  }
});

connectDB();

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
});