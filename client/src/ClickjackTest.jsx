/**
 * The purpose of this page is to
 * confirm that the Helmet protection
 * against ClickJacking, installed in the server,
 * is working properly.
 */


export default function ClickjackTest() {
    return (
        <html>
            <head>
                <title>Clickjack Test Page</title>
            </head>
            
            <h1>ClickJacking API Test</h1>

            <body>
                <iframe
                    src={import.meta.env.VITE_API_KEY + 'api/user/profile'} width="500" height="500" title="Backend Helmet frame protection test"
                ></iframe>
            </body>

            {/* <h1> ClickJacking URL Test </h1>
            <body>
                <iframe
                    src="https://growtalkplay.onrender.com/dashboard" width="500" height="500" title="Frontend Clickjacking frame protection"
                ></iframe>
            </body> */}
        </html>
    )
}
