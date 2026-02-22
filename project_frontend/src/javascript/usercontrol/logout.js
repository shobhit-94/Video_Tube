const logoutbtn = document.getElementById('logout-btn')
const confirmprompt = document.getElementById('confirm-prompt')
const yesbtn = document.getElementById('yes-btn')
const nobtn = document.getElementById('no-btn')

logoutbtn.addEventListener('click', (e) => {
    e.preventDefault();
    confirmprompt.style.display = "block"
})

try {
    yesbtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const response = await fetch('https://localhost:8002/api/v1/users/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            // body: JSON.stringify(payload),

            credentials: "include",

        })
        const data = await response.json()

        if (data.statuscode === 200) {
            console.log('Logged out successfully');
        //    Creting a dialog which shows "logging out"
            const dialog = document.createElement('div')
            const p=document.createElement('p')
            const paragraph = dialog.appendChild(p)
            paragraph.textContent = "logging out..."
            dialog.style.position = 'fixed';
            dialog.style.top = '50%';
            dialog.style.left = '50%';
            dialog.style.transform = 'translate(-50%,-50%)';
            dialog.style.background = 'white';
            dialog.style.padding = "10px 20px";
            dialog.style.border = "1px solid black";
            document.body.appendChild(dialog)

            // Delete the cookies
            document.cookie = "accesstoken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
            document.cookie = "refreshtoken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
            setTimeout(() => {
                dialog.remove();
                // alert('Logged out successfully')
                window.location.href = '/src/controllers/usercontol/login.html';
            }, 2000);
        }
        else {
            console.log(`${data?.message}:Response error in logging out`)
        }
    })
} catch (error) {
    throw new Error(error?.message || "error while logging logout")
} finally {
    confirmprompt.style.display = 'none'
}