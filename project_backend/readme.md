public temp
src app constrants index env gitignore prettier prettierignore
ye sab "How to setup a professional backend project". me bataya hai

.gitignore genrator se  jo jo file github pe push nahi ki jati hai 
usko package mil jata hai  manually kerne ki jarurat nhi padti hai

.prettierignore ko npm se insatll kiya "npm i -D prettier" dalke install kiya terminal se
nodemon ko "npm i -D nodemon" se terminal se insatll liya 

dependencies installation--
dotenv ko "npm i dotenv" ,
"npm i mongoose ","npm i express" ko install kiya


app banaegi "express" ke through
or database hoga mongodb ke through

important-
"try-catch" mai wrap kero errors aa sakti hai
ya phir "promises" use ker kyuki waha bhi to "resolve-reject" hoter hai
database dur hota hai isliye "async await" lagao

----------------------------------------------------------------
utils foler
app.js
apierror.js
apiresponse.js
asyncHAndler.js
Lec-8 Custom api response and error
----------------------------------------------------------------
models folder
video.model
user.model
video=>"User and video model with hooks and JWT"
Lect-9
*packages installed npm mongoose-aggregate-paginate-v2
 for writing complex aggregate queries
 *bcrypt package for hasing password(npm i bcrypt)
 *JWT package (npm i jsonwebtoken)
  JWT (JSON Web Token) in the context of Express.js is a standard for securely transmitting information as a JSON object between parties. It is commonly used for authentication and authorization in web applications.
 ----------------------------------------------------------------
Lect-10
how to upload file in backend|Multer

*npm i multer
*npm i cloudinary(register kerliya email-shobhitkumar94hwr@gmail.com,pass-SHOBHITkumar@123)
work1=.env file me ye add kiya
     {CLOUDINARY_CLOUD_NAME=dtwum0khh 
     CLOUDINARY_API_KEY=474421629897981
     CLOUDINARY_API_SECRET=9AuJCJS04qnrXgE2Jb0-9ABHMxs
     }
work2=user ki file ko temporary store kerna ke liye apne loacal storage me kaam kiya isem
      middlewares folder me multer.js likhi+multer.js me link hai ussme diskstorage ko pada or 
      multer.js me khucj modifications kerke copy kiya kyuki hum localstorage ke liye 
       diskstorage ko hi use ker re hai
      
 --------------------------------------------
 LEC-11HTTP CRASH COURSE| HTTP METHODS
 
 
 --------------------------------------------
 LEC-12 COMPLETE GUIDE FOR ROUTER AND CONTROLLER

 
 --------------------------------------------
 Lect-13(LOGIC BUILDING| REGISTER CONTROLLER)
 1.user.control.js me  steps lika ki kya kya steps rahenge user ko register kerne ke liye
   phir humne todi testing ki postsam se raw,json request me
   {"username":"abc@gmail.com"
   , "password":"123456"} bheza POST ke through to hume vo yaha 
  successfully visible hua console.log me 
 
 2.humne pehle multer.js se {upload}ko import kerwa liya
  user.control.js me  phir  uploadfield method me avatar,coverimage ko lia jo cloudanry me upload kerne the lekin usse pehle multer pe upload kiya 
  
3.steps ko implement kiya or cloudinary.js se {uploadobcloudnary} ko user.control.js me asitis import ker diya

4.apiresponse.js se apiresponse ko export kerwaya
or user.conrol.js me import kerwa diya

 ------------------------------------------------------
 LEC-14 How to use Postman for backend
 --------------------------------------------
 LEC-15 Access Refresh Token,Middleware and cookie Tokens
 access token and refresh token are commonly used for secuire authentication and secure surfing on websites

 *Acces token respresnts the user's identity and permissions and their role or access rights
  Its's a short lifespan limits(e.g.10-15miniutes) the window of misuse in case of thefr
 
 *Refresh token is used to genrate a new access token after validating the user, when the current token is expired
 Its a long lifespan limit (e.g. 5-6 days) and reduces the need of re-login the user frqently

when the access tooken is expired theninstaed of re-login with passsword every time 
User have to  hit a end point from where ther user's refresh token and server's refresh token is matched    
it it is correct then user recieves a new acces token from a server


*Create a loginuser function with steps for login a user
*Create a logout function(Note => agar logout kernre
ke liye usename or email logo to vo kisi or ka email or password dalker usse logout kerwa dega ye sahi nahi hai) iske liye hum khud ka middleware banaenge jo bataega  ki user hai ki nahi hai 
auth.middleware.js me apna middleware banaya hai.
Logout kernse se pehle hume user ko verify kerna hoga jiske lie 
jwt.verify() return decoded info in case of succss otherwise throws error

ye line samzho(auth.middleware me hai)
const token=req.cookies?.accesstoken ||req.header("Authorization")?.replace("Bearer ","")

{
This line is used to retrieve an **access token** from either cookies or the `Authorization` header in an Express.js application. Here's a breakdown:

### **Code:**
```javascript
req.cookies?.accestoken || req.header("Authorization")?.replace("Bearer ", "")
```

### **Explanation:**

1. **`req.cookies?.accestoken`:**
   - This part retrieves the `accestoken` value from the **cookies** attached to the request.
   - `req.cookies` contains all cookies sent by the client (requires middleware like `cookie-parser` to work).
   - `?.` (optional chaining) ensures the code doesn't throw an error if `req.cookies` is `undefined` (e.g., if cookies are not set or the middleware isn't used).

2. **`req.header("Authorization")`:**
   - This retrieves the value of the `Authorization` header from the HTTP request.
   - The `Authorization` header is often used for **Bearer tokens** in APIs for authentication. For example:
     ```
     Authorization: Bearer <access_token>
     ```

3. **`.replace("Bearer ", "")`:**
   - If a token is present in the `Authorization` header, this removes the `Bearer ` prefix (including the space) from the token, leaving only the token itself.
   - For example:
     - Input: `Bearer abc123xyz`
     - Output: `abc123xyz`

4. **Logical OR (`||`):**
   - This combines both sources (cookies and the `Authorization` header) to ensure the token can be retrieved from either.
   - If the token is not found in `req.cookies?.accestoken`, it falls back to `req.header("Authorization")`.

---

### **Purpose:**
This line is commonly used in authentication logic to extract the access token from:
1. **Cookies**: If the token is stored as a cookie (useful for browser-based authentication).
2. **Authorization Header**: If the token is sent as a Bearer token (common in API requests).

---

### **Example Usage:**
```javascript
const token = req.cookies?.accestoken || req.header("Authorization")?.replace("Bearer ", "");

if (!token) {
  return res.status(401).send("Access denied. No token provided.");
}

// Use the token for authentication
```

---

### **Key Takeaways:**
- This line provides flexibility to support token retrieval from both cookies and headers.
- The `replace` ensures that the token is clean and free of the `Bearer` prefix for further processing.
- The optional chaining (`?.`) avoids runtime errors if either `req.cookies` or `Authorization` is undefined.

}
 -----------------------------------------
 LEC-16 Access token and refresh token
 in backend

 is me hum user ke refreshtoken ko verify kerke new refreshtoken assign ker re hai
 user.control.js me refreshaccesstoken() me
 -----------------------
 LEC-17Writing update controlers
       for users
 

 --------------------------------------------
 LEC-18 Understand the subscrption schema
 --------------------------------------------
 descrption add kerna bhul gaya tha to bina subscrption schema delete kiye 
  mane pehle subcrption model me descrption add kiya taki jo log future me
   channels create kere unhe descrption ka field 
 mile add kerne ko lekkin jo pehle se hai unke liye maine subscrption.control me
 updateExistingSubscriptions method banaya jisme keval vo documents jisme descrption field 
 nhi hai unme descrption field ad ker saku or default me likhdo No description provided

 when i inspect and start editing in chrome then  all the html postions are why overlap on one another but when i close the inspect window then all the html are looks normally at their postions i want that when i open the inspect window then their is no change on my html elements they fix at thier postions

ChatGPT said:
This issue happens because of viewport resizing when you open DevTools (Inspect Element). When you open the inspect panel, the screen width changes, which can trigger responsive CSS rules (like @media queries) or flex/grid shrinking that causes overlap.

✅ Fixes to Prevent Overlapping When Opening Inspect Window
1️⃣ Force a Fixed Layout (Prevent Shrinking)
Add min-width to prevent elements from squishing when DevTools is opened.

css
Copy
Edit
body {
    min-width: 1200px; /* Set a minimum width for your layout */
}
🔹 Why? → Ensures the layout doesn’t shrink when DevTools resizes the screen.

2️⃣ Prevent Grid/Flexbox From Collapsing
If you are using CSS Grid or Flexbox, force a min-size to prevent elements from stacking.

css
Copy
Edit
.video-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    grid-auto-rows: minmax(100px, auto); /* Prevents collapse */
    gap: 10px;
}
🔹 Why? → Ensures grid items don’t overlap when resized.

3️⃣ Disable position: absolute If Not Needed
If any elements overlap weirdly, check if position: absolute is causing the issue. Try using relative instead.

css
Copy
Edit
.video-card {
    position: relative; /* Avoids unexpected overlap */
}
🔹 Why? → absolute positioning can mess up layout on resize.

4️⃣ Set a max-width for Containers
If containers resize too much, limit their width.

css
Copy
Edit
.container {
    max-width: 1200px; /* Prevents extreme resizing */
    margin: 0 auto; /* Keeps it centered */
}
🔹 Why? → Prevents elements from shrinking too much when DevTools is open.

5️⃣ Disable Zoom Effects (Optional)
Some browsers zoom out when Inspect is open. Fix this by enforcing zoom: 1;

css
Copy
Edit
html {
    zoom: 1; /* Fixes zoom inconsistencies */
}
🎯 Final Steps
1️⃣ Apply the fixes above (especially min-width).
2️⃣ Test by resizing the window manually before opening Inspect.
3️⃣ Check for overflow: hidden on parent containers (this can clip elements).


