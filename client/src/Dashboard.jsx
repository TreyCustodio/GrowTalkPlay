import {useNavigate} from "react-router-dom";
import {useState, useEffect} from "react";
import Header from "./Header";

function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch user's data after React renders the page
    useEffect(() => {
        async function fetchUserData() {
            try {
                // Send a GET request to the server
                const response = await fetch("http://localhost:8080/api/user/profile",
                    {
                        method: "GET",
                        credentials: "include"
                    }
                );

                if (!response.ok) {
                    // Navigate back to login and replace the browser history
                    navigate("/login", {replace: true});
                    return;
                }
                
                // Receive the user's JSON data from the server
                const data = await response.json();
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

    // async function handleLogout() {
    //     try {
    //         console.log("Logging Out");
    //     } catch(error) {
    //         console.error("Logging out failed:", error.message);
    //     }
    // }

    // if (loading) return <p>Loading user...</p>;

    // if (!user) return null;

    return (
        <>
        <Header></Header>
        <h1>Dashboard Page</h1>
        <h2>User Info</h2>
        <div>
            {/* <strong>Email</strong> <span>{user.u_email}</span> */}
        </div>
        </>
    );
}

export default Dashboard