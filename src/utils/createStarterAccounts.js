import bcrypt from "bcrypt";
import { User } from "../models/index.js";
import logger from "../middlewares/loggingMiddleware.js";

export async function createStarterAccounts() {
  try {
    const ownerExist = await User.findOne({ where: { role: "owner" } });
    if (!ownerExist) {
      logger.info("Tidak ada Owner ditemukan. Membuat akun starter...");

      // Starter passwords come from the environment. Without them,
      // no starter account is created.
      const starters = [
        { username: "owner", password: process.env.STARTER_OWNER_PASSWORD, role: "owner", fullName: "Owner Master" },
        { username: "admin", password: process.env.STARTER_ADMIN_PASSWORD, role: "admin", fullName: "Admin Master" },
        { username: "user", password: process.env.STARTER_USER_PASSWORD, role: "user", fullName: "User Biasa" },
      ].filter((acct) => acct.password);
      if (starters.length === 0) {
        logger.warn("STARTER_*_PASSWORD not set. Skipping starter accounts.");
        return;
      }

      for (const acct of starters) {
        const hash = await bcrypt.hash(acct.password, 10);
        await User.create({
          username: acct.username,
          email:    `${acct.username}@example.com`,  // <-- email wajib
          password: hash,
          role:     acct.role,
          fullName: acct.fullName,
        });
      }

      logger.info("Akun starter berhasil dibuat. Ganti kata sandi setelah login pertama.");
    } else {
      logger.info("Akun owner sudah ada. Melewati pembuatan akun starter.");
    }
  } catch (error) {
    logger.error(`Error dalam membuat akun starter: ${error.message}`);
  }
}
