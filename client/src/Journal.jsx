import {useNavigate} from 'react-router-dom';
import {useState, useEffect} from "react";

import Header3 from "./Header3.jsx";

export default function Journal() {
    const navigate = useNavigate();
    // const [user, setUser] = useState(null);
    const [entries, setEntries] = useState(null);

    const [loading, setLoading] = useState(true);


    // Fetch user's data after React renders the page
    useEffect(() => {
        async function fetchUserData() {
            try {
                // Authenticate the user's session and obtain their journal entries
                const response = await fetch(import.meta.env.VITE_API_KEY + 'api/user/profile/entries',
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
                // Store their journal entries in user_entries
                const res = await response.json();
                console.log("User entries list:", res.data);
                setEntries(res.data);
                // console.log("Entry 1:", entries.journals[0][0][0].title);
            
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

    if (loading) return <p>Loading user data...</p>;


  return (
    <>
        <Header3></Header3>
        <h2>Select an Entry to Edit or View</h2>
        <section id = "dashboardMain">
            {entries.journals[0][0].map((entry, index) => (
                <button key={index}>{entry.title}</button>
            ))}
        </section>

        <h2>Create a new Entry</h2>
        <section id = "dashboardMain">
            <button onClick={() => navigate("/dashboard/journal/entry")}>New Entry</button>
        </section>




    </>
  );
}