import {useNavigate} from 'react-router-dom';
import {useState, useEffect} from "react";

import Header3 from "./Header3.jsx";

/**
 * Allow the user to create and edit
 * journal entries.
 */


// Update the search field
function updateSearch(left, right) {
    const previousRow = Array.from({ length: right.length + 1 }, (_, index) => index);

    for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
        const currentRow = [leftIndex];
        for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
            const substitutionCost = left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1;
            currentRow[rightIndex] = Math.min(
                currentRow[rightIndex - 1] + 1,
                previousRow[rightIndex] + 1,
                previousRow[rightIndex - 1] + substitutionCost
            );
        }
        previousRow.splice(0, previousRow.length, ...currentRow);
    }

    return previousRow[right.length];
}


// Match the contents of the search query to any of the journal titles
// and score them based on their similiarity.
// Codex AI used to create this algorithm
function getTitleMatchScore(title, query) {
    const normalizedTitle = title.trim().toLowerCase();

    if (normalizedTitle === query) return 10_000;
    if (normalizedTitle.startsWith(query)) return 9_000;

    const matchPosition = normalizedTitle.indexOf(query);
    if (matchPosition >= 0) return 8_000 - matchPosition;

    const queryWords = query.split(/\s+/);
    const titleWords = normalizedTitle.split(/\s+/);
    if (queryWords.some((word) => word.length < 3)) return -1;

    const wordSimilarities = queryWords.map((queryWord) => {
        let bestSimilarity = 0;
        for (const titleWord of titleWords) {
            const distance = updateSearch(queryWord, titleWord);
            const similarity = 1 - distance / Math.max(queryWord.length, titleWord.length);
            bestSimilarity = Math.max(bestSimilarity, similarity);
        }
        return bestSimilarity;
    });

    // Only allow a match if the query differs from the title by no more than 40% (0.6)
    if (wordSimilarities.some((similarity) => similarity < 0.6)) return -1;
    const averageSimilarity = wordSimilarities.reduce((sum, similarity) => sum + similarity, 0) /
        wordSimilarities.length;
    return 1_000 + averageSimilarity * 1_000;
}


export default function Journal() {
    const navigate = useNavigate();
    // const [user, setUser] = useState(null);
    const [entries, setEntries] = useState(null);
    const [search, setSearch] = useState("");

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

    const journalEntries = entries?.journals?.[0]?.[0] ?? [];
    const normalizedSearch = search.trim().toLowerCase();
    const displayedEntries = normalizedSearch
        ? journalEntries
            .map((entry, index) => ({
                entry,
                index,
                score: getTitleMatchScore(entry.title ?? "", normalizedSearch),
            }))
            .filter(({ score }) => score >= 0)
            .sort((left, right) => right.score - left.score || left.index - right.index)
            .map(({ entry }) => entry)
        : journalEntries;


  return (
    <>
        <Header3></Header3>
        <h2>Select an Entry to Edit or View</h2>
        
        <input
            className="journal-search"
            type="search"
            placeholder="search for entries"
            aria-label="Search for entries"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
        />
        
        <section id = "dashboardMain">
            {displayedEntries.map((entry) => (
                <button
                    className="journal-button"
                    key={`${entry.u_id}-${entry.entry_id}`}
                    onClick={() => navigate("/dashboard/journal/entry", { state: { entry } })}
                >
                    {entry.title}
                </button>
            ))}
            {normalizedSearch && displayedEntries.length === 0 && <p>No entries found...</p>}
        </section>

        <h2>Create a new Entry</h2>
        <section id = "dashboardMain">
            <button className="dashboard-button" onClick={() => navigate("/dashboard/journal/entry")}>New Entry</button>
        </section>
            <br></br>

        <button className="dashboard-button" onClick={() => navigate("/dashboard")}>
            Return to Dashboard
        </button>



    </>
  );
}
