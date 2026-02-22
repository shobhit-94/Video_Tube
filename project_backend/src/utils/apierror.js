class apierror extends Error {
  constructor(
    statuscode,
    message = "Something went wrong",
    errors = [],
    stack
  ) {
    super(message); // calls Error(message)
    this.statuscode = statuscode; // HTTP code (400, 404, 500, etc.)
    this.data = null; // no data when error happens
    this.message = message; // error message
    this.success = false; // always false for error
    this.errors = errors; // additional error details (optional)

    //kaha-kaha kin files mai dikkat hai ye isse pata chalega
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}
export { apierror };

/*

can you please elaborate how this if-else works more beginner friendley way
 // Stack trace = where exactly the error happened
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
ChatGPT said:

Great question 🙌 — this part can feel confusing at first, so let’s slow it down and make it beginner-friendly.

We’re looking at this snippet:

// Stack trace = where exactly the error happened
if (stack) {
  this.stack = stack;
} else {
  Error.captureStackTrace(this, this.constructor);
}

1. What is a stack trace?

When an error happens in JavaScript/Node, it doesn’t just give you the message (like “User not found”).
It also gives you a stack trace = a list of files and line numbers that show where the error happened.

👉 Example:

Error: User not found
    at getUser (/controllers/userController.js:25:13)
    at processTicksAndRejections (node:internal/process/task_queues:96:5)


This is the stack trace. It helps developers debug.

2. The if (stack) part

When you create the error, you might want to manually pass in a custom stack trace (like from another error).

If you do that → we set this.stack = stack.

Example:

throw new apierror(500, "Something broke", [], "Custom stack trace here");


In this case, the class just uses the stack you passed.

3. The else part

If you don’t provide a stack trace, Node can automatically generate one using:

Error.captureStackTrace(this, this.constructor);


This means:
👉 “Hey Node, please create a normal stack trace starting from this point in the code.”

So instead of being empty, your error will still show where in your code it happened.

4. Beginner analogy 🎓

Think of stack trace like Google Maps navigation history:

If you already know the route you took (stack was passed in), then just show that.

If you don’t know the route, ask Google Maps (Error.captureStackTrace) to record it for you automatically.

Either way, you’ll have a map of how you got to the error.

5. Summary

✅ if (stack) → use the stack trace you provide.

✅ else → automatically generate a new stack trace.

🔍 Purpose → always ensure the error object shows where the bug happened, which makes debugging much easier.

*/
