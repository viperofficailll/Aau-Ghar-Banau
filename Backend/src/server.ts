import dotenv from "dotenv";
dotenv.config();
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
