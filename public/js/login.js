const loginForm =
document.querySelector("#loginForm");

const result =
document.querySelector("#result");


loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();


    const loginData = {

        email:
            document.querySelector("#email").value,

        password:
            document.querySelector("#password").value

    };


    try {

        const response = await fetch(
            "/api/auth/login",

            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(loginData)

            }

        );


        const data = await response.json();


        if (!response.ok) {

            throw new Error(data.message);

        }


        // Store token for this demonstration

        localStorage.setItem("token", data.token);


        // Redirect according to database role

        if (data.user.role === "patient") {

            window.location.href = "/patient.html";

        }

        else if (data.user.role === "doctor") {

            window.location.href = "/doctor.html";

        }


    } catch (error) {

        result.textContent = error.message;

    }

});