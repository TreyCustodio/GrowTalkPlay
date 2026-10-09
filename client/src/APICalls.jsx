
export default async function FetchEmailVerification(form) {
    // Email Verification API Call
    const response_email = await fetch('http://localhost:8080/api/otp/email', {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify({
            email: JSON.stringify(form.email.trim().toLowerCase())

        }),
    });

    const result_email = await response_email.json().catch(() => ({}));
    console.log(result_email);
    if (!response_email.ok) {
        console.log("Error sending Email Verification email...")
        return;
    }

}
