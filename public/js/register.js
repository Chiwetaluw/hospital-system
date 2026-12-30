const registerForm =
document.querySelector("#registerForm");

const result =
document.querySelector("#result");


registerForm.addEventListener("submit", async (e) => {

    e.preventDefault();


    const userData = {

        fullName:
            document.querySelector("#fullName").value,

        email:
            document.querySelector("#email").value,

        password:
            document.querySelector("#password").value,

        role:
            document.querySelector("#role").value

    };


    try {

        const response = await fetch(
            "/api/auth/register",

            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(userData)

            }

        );


        const data = await response.json();


        if (!response.ok) {

            throw new Error(data.message);

        }


        result.textContent = data.message;

        registerForm.reset();


    } catch (error) {

        result.textContent = error.message;

    }

});