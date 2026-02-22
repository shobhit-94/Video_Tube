try {
    const changepassword_form = document.getElementById('changepassword_form')
    changepassword_form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const oldpassword = document.getElementById('oldpassword').value;
        const newpassword = document.getElementById('newpassword').value;
        const Re_enter_newpassword = document.getElementById('Re-enter_newpassword').value
        console.log("oldpassword = ", oldpassword)
        console.log("newpassword = ", newpassword)
        console.log("Re_enter_newpassword = ", Re_enter_newpassword)
    
        if (newpassword !== Re_enter_newpassword) {
            window.alert('please enter the new password correct')
            window.reload();
        }
        const payload = {
            oldpassword,
            newpassword,
            Re_enter_newpassword
        }
    
       try {
         var response = await fetch('https://localhost:8002/api/v1/users/change-password', {
             method: 'POST',
             headers: {
                 'Content-Type': 'application/json'
             },
             body: JSON.stringify(payload),
             credentials: "include", 
            //  'Cookie': cookies // Include the cookies here
         })
         if (!response.ok) {
             throw new Error(`HTTP error! status: ${response.status}`)
         }
         const data = await response.json()
         if (data.statuscode === 200) {
            alert(`password changed successfully`)
            // Get the cookies from the response
         }
         else {
            throw new Error(`${data?.message} Something went wrong in getting response from frontend`)
                }
       } catch (error) {
        throw new Error(`${error?.message} Something went wrong in getting response from frontend`)
       }
        
        
    })
} catch (error) {
    throw new Error(`${error?.message} Something went wrong whle fetching the api change password `)
}