const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorize
} = require("../middleware/authMiddleware");

const {
    requestAssistance,
    getNotifications,
    markAsRead
} = require("../controllers/notificationController");


// Patient-only route

router.post(
    "/request-assistance",
    authenticate,
    authorize("patient"),
    requestAssistance
);


// Doctor-only route

router.get(
    "/my-notifications",
    authenticate,
    authorize("doctor"),
    getNotifications
);


router.patch(
    "/:id/read",
    authenticate,
    authorize("doctor"),
    markAsRead
);

module.exports = router;