import {Link, useNavigate} from "react-router-dom";
import {useState, useEffect} from "react";

import Header2 from "./Header2";

function Dashboard() {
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

    async function handleLogout() {
        console.log("Logging Out");
        try {
            await fetch(import.meta.env.VITE_API_KEY + "api/user/logout", {
                method: "POST",
                credentials: "include",
            });

            navigate("/login", { replace: true });
        } catch(error) {
            console.error("Logging out failed:", error.message);
        }
    }

    if (loading) return <p>Loading user data...</p>;

    if (!user) return null;

    return (
        <>
        <Header2></Header2>
        <h2><strong>Welcome, </strong> <span>{user.u_first_name}</span>!</h2>
        
        <section id = "welcome">
            <div>
                <text>
                Ready to grow today?<br></br>
                Let's get started with an {" "}
                </text>

                <Link to="/dashboard/activity" className = "link">
                activity
                </Link>!
            </div>
        </section>

        <section id = "dashboardMain">
            <button className="dashboard-button" onClick={() => navigate("/dashboard/activity")}>Daily Activity</button>
            <button className="dashboard-button" onClick={() => navigate("/dashboard/journal")}>My Journal</button>
        </section>

        <section id = "userInfo">
            <h2>Your Info</h2>
            <div>
                <text>Name: {user.u_first_name} {user.u_last_name}</text>
            </div>

            <div>
                <text>Email: {user.u_email}</text>
            </div>

            <div>
                <text>Id Number: {user.u_id}</text>
            </div>
        </section>

        <section id = "dashboardMain">
            <button className="dashboard-button" onClick={handleLogout}>Log Out</button>
        </section>
        </>
    );
}

export default Dashboard
