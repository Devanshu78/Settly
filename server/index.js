import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import router from "./route.js";

const app = express();

dotenv.config({ path: "./env" });

app.use(
  cors({
    origin: [process.env.CORS_ORIGIN],
    methods: "GET,POST,PUT,DELETE,PATCH,HEAD",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static("public"));

app.use("/api/user", router);

const connectDB = async () => {
  try {
    await mongoose.connect(`${process.env.MONGO_URI}/${process.env.DBNAME}`);
  } catch (error) {
    console.error("Error from DB :: ", error.message);
    process.exit(1);
  }
};

app.get("/", (req, res) => res.send("Server is running"));

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 8000, () => {
      console.log(`Server is runing at port ${process.env.PORT}`);
      console.log(`Database is connected at ${process.env.DBNAME}`);
    });
  })
  .catch((err) => console.log("MONGO DB connection failed !!! ", err.message));
