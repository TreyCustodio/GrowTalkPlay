/**
 * ================================
 * ====== Unauthorized Page =======
 * This page is displayed when an
 * unauthorized or blacklisted user
 * attempts to log in.
 * ================================
 */

import Header from "./Header.jsx";
import './App.css';

export default function Unauthorized() {
    return (
        <>
        <Header></Header>
        <div>
            <h1>Unauthorized</h1>
        </div>
        </>
    );
}