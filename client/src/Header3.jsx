import sprout from './assets/sprout.png';
import sprout2 from './assets/sprout2.png';
import journal from './assets/journal.png';


/**
 * Default GrowTalkPlay Header
 */
function Header3() {
    return (
        <>
            <section id="title2">
                <div>
                    <img src={sprout}></img>
                    <text>GrowTalkPlay</text>
                    <img src={sprout2}></img>
                    <img className="journal_image" src={journal}></img>
                </div>
            </section>
            <section id="spacer"></section>
        </>
        
    )
}

export default Header3