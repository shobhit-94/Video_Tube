
// const registerform = document.getElementById("registerform");
const registerform =document.querySelector('#register-form')
console.log("form"); 
registerform.addEventListener("submit", async (e) => {
try {
        e.preventDefault();
        const fullname = document.getElementById("fullname").value;
        const email = document.getElementById("email").value;
        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;
        const avatar = document.getElementById("avatar").files[0]
        const coverimage = document.getElementById("coverimage").files[0]
    
        const formdata = new FormData()
        formdata.append("fullname", fullname)
        formdata.append("email", email)
        formdata.append("username", username)
        formdata.append("password", password)
        formdata.append("avatar", avatar)
        formdata.append("coverimage", coverimage)
    
        try {
            var response = await fetch('https://localhost:8002/api/v1/users/register', {
                method: 'POST',
                body: formdata
            })
        } catch (error) {
            throw new Error(`${error?.message} Something went wrong while fetching in in regsitering user`)
        }
    
        /*
        This will create a new Error object with a custom message that 
        includes the original error message.
        Alternatively, you can also use the Error constructor to 
        create a new error object with a custom message and the original error as the cause:
        */
        const data = await response.json()
        if (data.statuscode === 200) {
            console.log('User registered successfully!')
        }
        else {
            throw new Error(`${data?.message} Something went wrong with the response in regsitering user`)
        }
    
    
} catch (error) {
    throw new Error(`${error?.message} Something went wrong in register.js`)
}
})