
const socketIO = require("socket.io");
const http = require("http");
const express = require("express");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

// Load environment variables
require("dotenv").config({
    path: "./.env",
});

// Allowed frontend origins
const allowedOrigins = [
    "http://localhost:3000",
    "https://e-shop-nu-jet.vercel.app",
    "https://e-shop-dtqcx1n06-mohammad-omair-aftabs-projects.vercel.app",
    "https://e-shop-git-master-mohammad-omair-aftabs-projects.vercel.app",
    process.env.FRONTEND_URL
].filter(Boolean);

// Socket.IO CORS configuration
const io = socketIO(server, {
    cors: {
        origin: allowedOrigins,
        methods: ["GET", "POST"],
        credentials: true
    }
});

// Express CORS configuration
app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Hello world from socket server!");
});

let users = [];

// Add a user if they are not already present
const addUser = (userId, socketId) => {
    !users.some((user) => user.userId === userId) &&
        users.push({ userId, socketId });
};

// Remove a user when disconnected
const removeUser = (socketId) => {
    users = users.filter((user) => user.socketId !== socketId);
};

const getUser = (receiverId) => {
    return users.find((user) => user.userId === receiverId);
};

// Create a message object
const createMessage = ({ senderId, receiverId, text, images }) => ({
    senderId,
    receiverId,
    text,
    images,
    seen: false,
});

io.on("connection", (socket) => {
    console.log("A user is connected");

    socket.on("addUser", (userId) => {
        addUser(userId, socket.id);
        io.emit("getUsers", users);
    });

    // Track messages sent to each user
    const messages = {};

    socket.on("sendMessage", ({ senderId, receiverId, text, images }) => {
        const message = createMessage({ senderId, receiverId, text, images });

        const user = getUser(receiverId);

        if (!messages[receiverId]) {
            messages[receiverId] = [message];
        } else {
            messages[receiverId].push(message);
        }

        io.to(user?.socketId).emit("getMessage", message);
    });

    socket.on("messageSeen", ({ senderId, receiverId, messageId }) => {
        const user = getUser(senderId);

        if (messages[senderId]) {
            const message = messages[senderId].find(
                (message) =>
                    message.receiverId === receiverId &&
                    message.id === messageId
            );

            if (message) {
                message.seen = true;

                io.to(user?.socketId).emit("messageSeen", {
                    senderId,
                    receiverId,
                    messageId,
                });
            }
        }
    });

    socket.on("updateLastMessage", ({ lastMessage, lastMessageId }) => {
        io.emit("getLastMessage", {
            lastMessage,
            lastMessageId,
        });
    });

    socket.on("disconnect", () => {
        console.log("A user disconnected!");
        removeUser(socket.id);
        io.emit("getUsers", users);
    });
});

server.listen(process.env.PORT || 4000, () => {
    console.log(`Socket.IO server is running on port ${process.env.PORT || 4000}`);
});
