const token = localStorage.getItem("token");

const notificationList =
document.querySelector("#notificationList");

const notificationCount =
document.querySelector("#notificationCount");


let unreadCount = 0;


// Connect to notification server

const socket = io({

    auth: {
        token: token
    }

});


// Receive new notification

socket.on("newNotification", (notification) => {

    const li = document.createElement("li");

    li.textContent = notification.message;

    notificationList.prepend(li);


    unreadCount++;

    notificationCount.textContent =
        `Unread: ${unreadCount}`;

});


// Load previous notifications

async function loadNotifications() {

    const response = await fetch(
        "/api/notifications/my-notifications",

        {

            headers: {

                "Authorization": `Bearer ${token}`

            }

        }

    );


    if (!response.ok) {

        console.error("Unable to load notifications");

        return;

    }


    const notifications = await response.json();


    notificationList.replaceChildren();

    unreadCount = 0;


    notifications.forEach(notification => {

        const li = document.createElement("li");

        li.textContent = notification.message;

        notificationList.appendChild(li);


        if (!notification.is_read) {

            unreadCount++;

        }

    });


    notificationCount.textContent =
        `Unread: ${unreadCount}`;

}


loadNotifications();


// Handle connection errors

socket.on("connect_error", (error) => {

    console.error("Connection error:", error.message);

});