import dotenv from "dotenv";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Try to load .env first, then config.env as fallback
dotenv.config({ path: join(__dirname, '../.env') });
if (!process.env.MONGO_URI) {
  dotenv.config({ path: join(__dirname, '../config.env') });
}

import { app } from "./app.js";
import { dbconn } from "./db/dbconn.js";
const PORT = process.env.PORT;

dbconn()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`listening on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log("mongodb connection failed ", error);
  });
