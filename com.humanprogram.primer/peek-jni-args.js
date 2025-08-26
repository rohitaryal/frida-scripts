/* This script hooks over the JNI calls from "com.humanprogram.primer.application.JNIStringProvider" class.
 *
 * I haven't looked over what the 'libprimer.so' actually does, but I can make a guess:
 *
 * 1) 3 methods can be invoked from 'libprimer.so': 
 *      - stringFromJNI
 *      - firstJNIValidation
 *      - secondJNIValidation
 * 
 * 2) Of these 3, only "stringFromJNI" is called when application launches.
 *      - Just found out, the rest 2 get executed only if "stringFromJNI"
 *        isn't provided expected hash OR it doesn't return correct return value
 *      - So we are fine as long as "stringFromJNI" returns correct return value
 *
 * 3) stringFromJNI args:
 *      - SHA256 of something (f0f30b206c839d8af4f82e9573f21c546dd50686c4b8beac3e6d872999e8f732)
 *      - context (ignore it)
 * 
 * 4) stringFromJNI returns: "OG|*[>tSCa_be5f+1VW2*mv/5RN&w8Mrq,?C5/62l*:23sGZ2[lOics21o&om7"
 *              - Only if the SHA256 hash is exactly as above provided
 *              - I think this is the valid "answer" the function is supposed to return
 *
 * 5) NOTE: The only thing that matters is the correct return value to make app run. NOTHING ELSE!!
 * */
Java.perform(function () {
    console.log("\n [*] Script initiated...\n");

    // We have native function signature here
    const targetClass = Java.use("com.humanprogram.primer.application.JNIStringProvider");

    // These are the methods to hook, specially "stringFromJNI"
    const targetMethods = ["firstJNIValidation", "secondJNIValidation", "stringFromJNI"];

    // We are more concerned for "stringFromJNI", so any other invocation might crash
    targetMethods.forEach(method => {
        // Variadic function to auto adjust arguments count
        targetClass[method].implementation = function (...args) {
            // Try setting a wrong SHA256 hash to trigger the dialog
            if (method == targetMethods[2]) { args[0] = "f0f30b206c839d8af4f82e9573f21c546dd50686c4b8beac3e6d872999e8f732" }

            const result = this[method](...args);

            // Pretty Print
            console.warn(`${method}()`);
            console.log(args.map((arg, index) => `  Arg${index}: ${arg}`).join("\n"));
            console.log("  Returns: " + result + "\n");

            // return result;

            // This is all that's needed
            return "OG|*[>tSCa_be5f+1VW2*mv/5RN&w8Mrq,?C5/62l*:23sGZ2[lOics21o&om7";
        }
    });
})
