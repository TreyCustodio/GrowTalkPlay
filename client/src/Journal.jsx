import {useNavigate} from 'react-router-dom';
import {useState, useEffect} from "react";

import Header2 from "./Header2.jsx";

export default function Journal() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);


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

  return (
    <>
        <Header2></Header2>
        <h1>Journal</h1>

    </>
  );
}