import {useNavigate} from 'react-router-dom';
import {useState, useEffect} from "react";
import Field from "./Field.jsx";

import Header3 from "./Header3.jsx";
import "./Entry.css";

export default function Journal() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);


    const [entry, setEntry] = useState({
        title: "",
        content: "",
    });

    const [errors, setErrors] = useState({});


    function updateField(field, value) {
        setEntry((prev) => ({...prev, [field]: value}));
    }

    // // Fetch user's data after React renders the page
    useEffect(() => {
        async function fetchUserData() {
            try {
                // Send a GET request to the server
                const response = await fetch(import.meta.env.VITE_API_KEY + 'api/user/profile',
                    {
                        method: "GET",
                        credentials: "include"
                    }
                );

                if (!response.ok) {
                    // Navigate back to login and replace 
                    // the browser history
                    navigate("/login", {replace: true});
                    return;
                }
                
                // Receive the user's JSON data from the server
                const data = await response.json();
                console.log("User data:", data.data);
                setUser(data.data);
            
            // Catch any errors and safely navigate back to login
            } catch (error) {
                console.error("Authentication check failed:", error);
                navigate("/login", {replace: true});
            
            // Finish loading the page
            } finally {
                setLoading(false);
            }
        }
        fetchUserData();

    }, [navigate]);


    async function saveEntry(){
        console.log("Saving Entry");
        try {
            const response = await fetch(import.meta.env.VITE_API_KEY + 'api/user/journal/entry/new', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },
                
                credentials: "include",

                // The body contains the user's data
                body: JSON.stringify({
                    entry_title: entry.title,
                    entry_content: entry.content,
                    user_id: user.u_id,
                    user_email: user.u_email
                })
            });

            // Wait for the response and log it
            const result = await response.json();
            
            // Evaluate the error
            if (!response.ok) {
                console.log("Error saving entry...");
                return;
            }

            // Success message
            console.log("Entry saved! JSON:", result);
            navigate("/dashboard/journal");

        } catch (err) {
            console.log(err.stack);
        } 
    }

  return (
    <>
        <Header3></Header3>
        <h2>New Entry</h2>
        <form id = "entry">
            <Field label="Title" error = {errors.title}>
                <br></br>
                <input
                    className='title'
                    value = {entry.title}
                    onChange={(e) => updateField("title", e.target.value)}

                />
            </Field>

            <br></br>
            <Field label="Content" error = {errors.content}>
                <br></br>
                <input
                    value = {entry.content}
                    onChange={(e) => updateField("content", e.target.value)}
                />
            </Field>
            <br></br>

        </form>
        <section id = "dashboardMain">
            <button onClick={saveEntry}>Save</button>
        </section>




    </>
  );
}