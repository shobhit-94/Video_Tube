try {
  const login_form = document.getElementById('login_form')
  console.log("login_form")
  login_form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value
    const password = document.getElementById('password').value
    const email = document.getElementById('email').value
    console.log("username = ", username)
    console.log("password = ", password)
    console.log("email = ", email)

    const payload = {
      username,
      password,
      email
    }
    try {

      var response = await fetch('https://localhost:8002/api/v1/users/login', {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),

        credentials: "include", // Add this line
        // credentials: 'same-origin' // Update this line
      })
      // console.log("hellocookies")


      const data = await response.json()
      if (data.statuscode !== 200) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      if (data.statuscode === 200) {

        // Get the cookies from the response
        const accesstoken = data.data.accesstoken;
        const refreshtoken = data.data.refreshtoken;

        // Store the tokens in cookies
        document.cookie = `accesstoken=${accesstoken}; path=/ `;
        document.cookie = `refreshtoken=${refreshtoken}; path=/`;

        //  Prevents JavaScript from accessing it
        //  secure: true,    //  Required for HTTPS
        //  sameSite: "None"
        console.log(`User login successfully`)
        // Get the Set-Cookie header from the response
        alert("Login Successful!");
        // If the Set-Cookie header exists, parse it and set the cookie

      } else {
        throw new Error(`${data?.message} Something went wrong with the response in login.js`)
      }
    } catch (error) {
      throw new Error(`${error?.message} Something went wrong while fetching api of login
            form from frontend`)
    }

    // const data = await response.json()
    // if (data.statuscode === 200) {
    //     console.log(`User login successfully`)
    // }
    // else {
    //     throw new Error(`${data?.message} Something went wrong with the response in login.js`)
    // }
    

  })
} catch (error) {
  throw new Error(`${error?.message} Something went wrong in login.js`)
}
