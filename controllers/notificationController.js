const db = require("../config/db");


// PATIENT REQUESTS ASSISTANCE

exports.requestAssistance = async (req, res) => {

    const connection = await db.getConnection();

    try {

        await connection.beginTransaction();


        // Find all approved doctors

        const [doctors] = await connection.query(

            `SELECT id
             FROM users
             WHERE role = ?
             AND doctor_status = ?`,

            ["doctor", "approved"]

        );


        if (doctors.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                message: "No approved doctors available"
            });

        }


        const message =
            "A patient has requested medical assistance.";


        // Save one notification per doctor

        const notificationIds = [];


        for (const doctor of doctors) {

            const [result] = await connection.query(

                `INSERT INTO notifications
                 (user_id, message)
                 VALUES (?, ?)`,

                [doctor.id, message]

            );


            notificationIds.push({

                doctorId: doctor.id,

                notificationId: result.insertId

            });

        }


        await connection.commit();


        // Send notifications after successful database commit

        for (const item of notificationIds) {

            req.io
                .to(`doctor:${item.doctorId}`)
                .emit("newNotification", {

                    id: item.notificationId,

                    message: message,

                    is_read: false

                });

        }


        res.status(200).json({

            message: "Assistance request sent to doctors",

            notificationsSent: notificationIds.length

        });


    } catch (error) {

        await connection.rollback();

        console.error(error);

        res.status(500).json({
            message: "Unable to send assistance request"
        });

    } finally {

        connection.release();

    }

};


// DOCTOR GETS OWN NOTIFICATIONS

exports.getNotifications = async (req, res) => {

    try {

        const [notifications] = await db.query(

            `SELECT id, message, is_read, created_at
             FROM notifications
             WHERE user_id = ?
             ORDER BY created_at DESC`,

            [req.user.id]

        );


        res.json(notifications);


    } catch (error) {

        res.status(500).json({
            message: "Unable to retrieve notifications"
        });

    }

};


// DOCTOR MARKS NOTIFICATION AS READ

exports.markAsRead = async (req, res) => {

    try {

        const [result] = await db.query(

            `UPDATE notifications
             SET is_read = TRUE
             WHERE id = ?
             AND user_id = ?`,

            [req.params.id, req.user.id]

        );


        if (result.affectedRows === 0) {

            return res.status(404).json({
                message: "Notification not found"
            });

        }


        res.json({
            message: "Notification marked as read"
        });


    } catch (error) {

        res.status(500).json({
            message: "Unable to update notification"
        });

    }

};