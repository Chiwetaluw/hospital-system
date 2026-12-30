require("dotenv").config();

const express = require("express");

const http = require("http");

const jwt = require("jsonwebtoken");

const helmet = require("helmet");

const { Server } = require("socket.io");

const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/authRoutes");

const notificationRoutes =
require("./routes/notificationRoutes");


const app = express();

const server = http.createServer(app);


const io = new Server(server);


// Security middleware

app.use(helmet());

app.use(express.json());

app.use(express.static("public"));


// Rate limiting for authentication

const authLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    max: 20,

    message: {
        message: "Too many attempts. Try again later."
    }

});

app.use("/api/auth", authLimiter);


// Make Socket.IO available to controllers

app.use((req, res, next) => {

    req.io = io;

    next();

});


// Socket authentication

io.use((socket, next) => {

    try {

        const token = socket.handshake.auth.token;

        if (!token) {

            return next(new Error("Authentication required"));

        }


        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );


        if (decoded.role !== "doctor") {

            return next(new Error("Doctor access only"));

        }


        socket.user = decoded;

        next();


    } catch (error) {

        next(new Error("Invalid token"));

    }

});


// Doctor notification rooms

io.on("connection", (socket) => {

    socket.join(`doctor:${socket.user.id}`);

    console.log("Doctor connected:", socket.user.id);

});


// API routes

app.use("/api/auth", authRoutes);

app.use("/api/notifications", notificationRoutes);


// Start server

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {

    console.log(`Hospital server running on port ${PORT}`);

});