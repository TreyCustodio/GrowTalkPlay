import {useLocation, useNavigate} from 'react-router-dom';
import {useState, useEffect} from "react";
import Field from "./Field.jsx";

import Header3 from "./Header3.jsx";
import "./Entry.css";

/**
 * Allow the user to edit a particular journal entry.
 */
export default function Journal() {
    const navigate = useNavigate();
    const location = useLocation();
    const selectedEntry = location.state?.entry;
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    
    // Set the state of the entries
    const [entry, setEntry] = useState(() => ({
        entry_id: selectedEntry?.entry_id ?? null,
        title: selectedEntry?.title ?? "",
        content: selectedEntry?.content ?? "",
    }));

    const [errors, setErrors] = useState({});


    // Update the state of the Title and Content Fields
    function updateField(field, value) {
        const updatedEntry = { ...entry, [field]: value };
        setEntry(updatedEntry);

        if (Object.keys(errors).length > 0) {
            const titleIsBlank = !updatedEntry.title.trim();
            const contentIsBlank = !updatedEntry.content.trim();
            
            // Display an error message if either or both of the fields are empty
            if (titleIsBlank && contentIsBlank) {
                setErrors({ content: "You must name your entry and write something before saving!" });
            } else if (titleIsBlank) {
                setErrors({ title: "Please give your entry a title." });
            } else if (contentIsBlank) {
                setErrors({ content: "Complete your entry to save it!" });
            } else {
                setErrors({});
            }
        }
    }


    // Navigate back to journals page
    function returnToJournals() {
        const confirmed = window.confirm(
            "Are you sure you want to go back to your journals page without saving?"
        );

        if (confirmed) {
            navigate("/dashboard/journal");
        }
    }


    // Fetch user's data after React renders the page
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


    // Save the user's journal entry
    async function saveEntry(){
        const titleIsBlank = !entry.title.trim();
        const contentIsBlank = !entry.content.trim();

        if (titleIsBlank && contentIsBlank) {
            setErrors({ content: "You must name your entry and write something before saving!" });
            return;
        }
        if (titleIsBlank) {
            setErrors({ title: "Please give your entry a title." });
            return;
        }
        if (contentIsBlank) {
            setErrors({ content: "Complete your entry to save it!" });
            return;
        }

        setErrors({});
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
                    entry_id: entry.entry_id,
                    user_id: user.u_id,
                    user_email: user.u_email
                })
            });

            // Wait for the response and log it
            const result = await response.json().catch(() => ({}));
            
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
        <h2>{entry.entry_id === null ? "New Entry" : "Edit Entry"}</h2>
        <form id = "entry">
            <Field label="Title">
                <br></br>
                <input
                    className='title'
                    value = {entry.title}
                    onChange={(e) => updateField("title", e.target.value)}

                />
            </Field>
            {errors.title && <p className="form-error" role="alert">{errors.title}</p>}

            <br></br>
            <Field label="Content">
                <br></br>
                <textarea
                    value = {entry.content}
                    onChange={(e) => updateField("content", e.target.value)}
                />
            </Field>
            {errors.content && <p className="form-error" role="alert">{errors.content}</p>}
            <br></br>

        </form>
        <section id = "dashboardMain">
            <button className="back-button" type="button" onClick={returnToJournals}>Back to Journals</button>
            <button className="dashboard-button" onClick={saveEntry}>Save</button>
        </section>




    </>
  );
}
