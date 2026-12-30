const db = require("../config/db");

const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");


// REGISTER USER

exports.registerUser = async (req, res) => {

    try {

        const {
            fullName,
            email,
            password,
            role
        } = req.body;


        // Validate required fields

        if (!fullName || !email || !password || !role) {

            return res.status(400).json({
                message: "All fields are required"
            });

        }


        // Validate role

        if (!["patient", "doctor"].includes(role)) {

            return res.status(400).json({
                message: "Invalid registration role"
            });

        }


        // Validate password length

        if (password.length < 8) {

            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });

        }


        // Check if email already exists

        const [existingUser] = await db.query(

            "SELECT id FROM users WHERE email = ?",

            [email.trim().toLowerCase()]

        );


        if (existingUser.length > 0) {

            return res.status(409).json({
                message: "Email already registered"
            });

        }


        // Hash password

        const hashedPassword = await bcrypt.hash(password, 12);


        // Doctor accounts require approval

        const doctorStatus =
            role === "doctor" ? "pending" : null;


        // Save user in database

        const [result] = await db.query(

            `INSERT INTO users
            (full_name, email, password, role, doctor_status)
            VALUES (?, ?, ?, ?, ?)`,

            [
                fullName.trim(),
                email.trim().toLowerCase(),
                hashedPassword,
                role,
                doctorStatus
            ]

        );


        res.status(201).json({

            message:
                role === "doctor"
                    ? "Registration successful. Awaiting doctor approval."
                    : "Patient registration successful.",

            userId: result.insertId

        });


    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Registration failed"
        });

    }

};



// LOGIN USER
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [users] = await db.query(
            `SELECT id, full_name, email, password, role, doctor_status
             FROM users
             WHERE email = ?`,
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = users[0];

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (user.role === "doctor" && user.doctor_status !== "approved") {
            return res.status(403).json({
                message: "Doctor account is awaiting approval"
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing from environment variables");
            return res.status(500).json({
                message: "Server configuration error"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                fullName: user.full_name,
                email: user.email,
                role: user.role,
                doctorStatus: user.doctor_status
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Login failed"
        });
    }
};