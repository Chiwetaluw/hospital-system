const jwt = require("jsonwebtoken");

const db = require("../config/db");

// AUTHENTICATION

exports.authenticate = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {

        return res.status(401).json({
            message: "Please login first"
        });

    }


    const token = authHeader.split(" ")[1];


    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });

    }

};

// ROLE AUTHORIZATION

exports.authorize = (...roles) => {

    return async (req, res, next) => {

        try {

            if (!roles.includes(req.user.role)) {

                return res.status(403).json({
                    message: "You are not authorized"
                });

            }

            // Recheck current account status in database

            const [users] = await db.query(

                 `SELECT role, doctor_status
                 FROM users
                 WHERE id = ?
                 `,

                 [req.user.id]

            );

            if (users.length === 0) {

                return res.status(401).json({
                    message: "Account not found"
                });

            }


            const user = users[0];

            if (user.role !== req.user.role) {

                return res.status(403).json({
                    message: "Account permissions changed"
                });

            }

            if (
                user.role === "doctor" &&
                user.doctor_status !== "approved"
            ) {

                return res.status(403).json({
                    message: "Doctor account not approved"
                });

            }

            next();

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Authorization failed"
            });

        }

    };

};