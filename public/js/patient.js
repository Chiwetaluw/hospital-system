const requestBtn = document.querySelector("#requestBtn");

const result = document.querySelector("#result");

requestBtn.addEventListener("click", async () => {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch(
            "/api/notifications/request-assistance",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",

                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        result.textContent = data.message;

    } catch (error) {

        result.textContent = error.message;

    }

});