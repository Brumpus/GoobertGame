import React, { useEffect } from "react";
import { doorOpenSound, goobertSnoreSound } from "./audio";
import { load, rooms } from "../App";
import "../styles/bedroom.css";
import useGooberts from "../GoobertContext";

export default function Bedroom() {
    let { doorRefs, gooberts } = useGooberts();

    /* Goobert Snoring */

    // Check if at least one Goobert is sleeping in the bedroom.
    const isSleeping = gooberts.some(goobert =>
        goobert.room === rooms.bedroom &&
        goobert.sleeping > 0 &&
        !goobert.isDragged &&
        !goobert.isMutant
    );

    // Control the snoring sound based on sleeping Gooberts.
    useEffect(() => {
        if (isSleeping) {
            if (!goobertSnoreSound.playing()) {
                goobertSnoreSound.play();
            }
        } else {
            goobertSnoreSound.stop();
        }

        // Stop snoring when leaving the bedroom.
        return () => {
            goobertSnoreSound.stop();
        };
    }, [isSleeping]);

    return(
        <main className="bedroom">
            {/* BEDROOM WALL */}
            <div id="wall">

                {/* BEDROOM LOGO */}
                    <button 
                    className="bedroom-logo"
                    onClick={() => alert('You found my secret easter egg!')}
                >
                    <img className="img-fluid" 
                        src="../images/bedroom/BedroomLogo.webp" 
                        alt="BedRoom" 
                    />
                </button>

                {/* EXIT TO HUB */}
                <div className="exit-controls" ref={doorRefs.bedroomHub}>
                    <button 
                        className="exit-button" 
                        // Play the door click sound before returning to the Hub.
                        onClick={() => {
                            doorOpenSound.play();
                            load(rooms.hub);
                        }}>

                        <span>BACK TO HUB</span>
                    </button>
                </div>
            </div>

            {/* BEDROOM FLOOR */}
            <div id="floor-wrapper">
                <div className="bedroom-beds">
                    <button 
                        //TODO: Add mechanism for sleeping gooberts
                        /*onClick={() => david.sleep()}*/ 
                        className="bedroom-bed-button"
                        title="Click Here to sleep!"
                    >
                        <img 
                            src="images/bedroom/GoobBedWeb.webp" 
                            alt="" 
                        />
                    </button>

                    <button 
                        /*onClick={() => david.sleep()}*/ 
                        className="bedroom-bed-button"
                        title="Click Here to sleep!"
                    >
                        <img 
                            src="images/bedroom/GoobBedWeb.webp" 
                            alt="" 
                        />
                    </button>

                    <button 
                        /*onClick={() => david.sleep()}*/ 
                        className="bedroom-bed-button"
                        title="Click Here to sleep!"
                    >
                        <img 
                            src="images/bedroom/GoobBedWeb.webp" 
                            alt="" 
                        />
                    </button>

                    <button 
                        /*onClick={() => david.sleep()}*/ 
                        className="bedroom-bed-button"
                        title="Click Here to sleep!"
                    >
                        <img 
                            src="images/bedroom/GoobBedWeb.webp" 
                            alt="" 
                        />
                    </button>
                </div>
            </div>                       
        </main>
    );
}