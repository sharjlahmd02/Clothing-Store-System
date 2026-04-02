import express from "express";
import cors from "cors"
import dotenv from "dotenv"
import connectDB from "./config/connection.js";
import errorHandler from "./middlewares/errorHandler.js";
import authRouter from "./routes/authRoutes.js"
import customerRouter from "./routes/customerRoutes.js";
import measurementRouter from "./routes/measurementRoutes.js"
import orderRouter from "./routes/orderRoutes.js"
import paymentRouter from "./routes/paymentRoutes.js"
import laborRouter from "./routes/laborRoutes.js"
import attendanceRouter from "./routes/attendanceRoutes.js"
import dashboardRouter from "./routes/dashboardRoutes.js"
import receiptRouter from "./routes/receiptRoutes.js"


//intialize .env
dotenv.config();


// initialize app and port
const app = express();
const PORT = process.env.PORT || 3000;

/* =========================
    MIDDLEWARE
========================= */

// parse JSON
app.use(express.json());

// parse URL encoded data (forms)
app.use(express.urlencoded({ extended: true }));

// simple request logger --- show api request path
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Enable CORS
app.use(cors()); 

/* =========================
    MONGO_DB CONNECTION
========================= */
connectDB();

/* =========================
    ROUTES
========================= */

app.use("/api/auth", authRouter);
app.use("/api/customer", customerRouter);
app.use("/api/measurement", measurementRouter);
app.use("/api/order", orderRouter);
app.use("/api/payment", paymentRouter);
app.use("/api/labor", laborRouter);
app.use("/api/attendance", attendanceRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/receipt", receiptRouter);


/* =========================
    NOT FOUND HANDLER
========================= */

app.use((req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
});

/* =========================
    GLOBAL ERROR HANDLER
========================= */

app.use(errorHandler);

/* =========================
    START SERVER
========================= */

app.listen(PORT, () => {
  console.log("Server is running at:", PORT);
});