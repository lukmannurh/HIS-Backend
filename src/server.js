import dotenv from "dotenv";
dotenv.config();

import db from "./models/index.js";
import { createStarterAccounts } from "./utils/createStarterAccounts.js";
import logger from "./middlewares/loggingMiddleware.js";
import app from "./app.js";

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "localhost";

async function startServer() {
  try {
    // 1. Periksa koneksi database
    await db.sequelize.authenticate();
    logger.info("Koneksi database berhasil.");

    // 2. (Optional) Seed akun starter
    await createStarterAccounts();

    // 3. Jalankan server
    app.listen(PORT, HOST, () => {
      logger.info(`Server berjalan di http://${HOST}:${PORT}`);
      logger.info(`Swagger docs: http://${HOST}:${PORT}/api-docs`);
      logger.info(`Front-end origin diizinkan: ${process.env.FRONTEND_URL}`);
    });
  } catch (err) {
    logger.error("Gagal memulai server:", err);
    process.exit(1);
  }
}

startServer();
