/**
 * A basic Text-entry Field.
 * Don't forget to render its children!!
 * 
 * For Errors: Only render the error message
 * of there is an error!
 */


function Field({label, error, children}) {
    return (
        <div>
            <label>{label}</label>
            {children}
            {error && <div className="signup-error form-error"> {error} </div>}
        </div>
    );
}

export default Field
