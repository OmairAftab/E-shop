
const express = require("express");
const errorMiddleware = require("./middleware/error");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();

// Load environment variables before configuring CORS
// In production, environment variables are injected by Docker/hosting.
if (process.env.NODE_ENV !== "production") {
    require("dotenv").config({
        path: "backend/config/.env"
    });
}

// Allowed frontend origins
const allowedOrigins = [
    "http://localhost:3000",
    "https://e-shop-nu-jet.vercel.app",
    "https://e-shop-dtqcx1n06-mohammad-omair-aftabs-projects.vercel.app",
    "https://e-shop-git-master-mohammad-omair-aftabs-projects.vercel.app",
    process.env.FRONTEND_URL
].filter(Boolean);

// CORS configuration
app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}));

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// User routes
const user = require("./controller/user.js");
app.use("/user", user);

// Shop routes
const shop = require("./controller/shop.js");
app.use("/shop", shop);

// Product routes
const product = require("./controller/product.js");
app.use("/product", product);

// Event routes
const event = require("./controller/event.js");
app.use("/event", event);

// Coupon routes
const couponCode = require("./controller/couponCode.js");
app.use("/coupon", couponCode);

// Order routes
const order = require("./controller/order.js");
app.use("/order", order);

// Conversation routes
const conversation = require("./controller/conversation.js");
app.use("/conversation", conversation);

// Message routes
const message = require("./controller/message.js");
app.use("/message", message);

// Root route — confirms backend is running
app.get("/", (req, res) => {
    res.send("E-shop backend is running!");
});

// Error handling middleware
app.use(errorMiddleware);

module.exports = app;
