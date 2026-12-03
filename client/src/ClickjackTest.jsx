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
            
            <h1>ClickJacking Test</h1>
            
            <body>
                {/* <iframe src="https://www.example.com/" width="500" height="500"></iframe> */}
                <iframe src="https://growtalkplay.onrender.com/dashboard" width="500" height="500"></iframe>
            </body>
        </html>
    )
}