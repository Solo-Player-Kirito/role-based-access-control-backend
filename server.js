require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const app = express();
const PORT = process.env.PORT || 5001;
// exposing url intentially due to deployement on free servers, this env files some time may not configure properly or may take time to get configured so i am exposing url for now otherwise we never expose any sensitive data
const DB =
  process.env.MONGO_URL ||
  "mongodb+srv://sonu:sonu123@cluster0.vb1roxq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
app.use(cors());
app.use(express.json());

mongoose
  .connect(DB)
  .then(() => {
    console.log("db connected");
  })
  .catch((err) => {
    console.log("db connection failed: ", err.message);
  });
const authRouter = require("./routes/auth.routes");
app.use("/api/auth", authRouter);

app.listen(PORT, () => {
  console.log(`server is listning of port: ${PORT}`);
});
