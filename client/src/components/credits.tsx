"use strict";
import React, { type MouseEventHandler } from "react";


/* Credits screen. This is a React screen, not another HTML page. */
type CreditsProps = {
    onHover: MouseEventHandler<HTMLButtonElement>,
    onBack: MouseEventHandler<HTMLButtonElement>
}
export default function Credits(props: CreditsProps) {
    return (
        <section className="credits-screen" aria-label="Gooberts credits">
            {/* Return to the menu without reloading the page. */}
            <button type="button" className="btn btn-credits credits-back menu-button"
                    onMouseEnter={props.onHover} onClick={props.onBack}>
                Back to Menu
            </button>

            {/* The text moves upward automatically, like movie credits. */}
            <div className="credits-window">
                <div className="credits-scroll">

                    <h1>Gooberts</h1>

                    {/* Development team with rainbow colors */}
                    <h2>Development Team</h2>

                    <p style={{ color: "#FF4D6D" }}>Annette</p>
                    <p style={{ color: "#FF922B" }}>Elena</p>

                    <p className="team-member" style={{ color: "#FFD43B" }}>
                        Joseph
                        <span className="team-role">-&nbsp;&nbsp;&nbsp;Repository&nbsp;&nbsp;&nbsp;Maintainer</span>
                    </p>

                    <p style={{ color: "#51CF66" }}>Katalina</p>

                    <p className="team-member" style={{ color: "#22B8CF" }}>
                        Quinton
                        <span className="team-role">-&nbsp;&nbsp;&nbsp;Scrum&nbsp;&nbsp;&nbsp;Reporter</span>
                    </p>

                    <p style={{ color: "#4C6EF5" }}>Spencer</p>

                    {/* Art and Assets */}
                    <h2>Art&nbsp;&&nbsp;Assets</h2>
                    <p>Main Menu Background — KrycerKris / DeviantArt</p>

                    <h3>Gooberts / Accessories</h3>
                    <p style={{ color: "#FF922B" }}>Elena</p>

                    <h3>Tree / Fruits</h3>
                    <p style={{ color: "#FF922B" }}>Elena</p>

                    <h3>Dungeon</h3>
                    <p style={{ color: "#22B8CF" }}>Quinton</p>

                    <h3>Bedroom</h3>
                    <p style={{ color: "#22B8CF" }}>Quinton</p>

                    

                    <h3>Community Room</h3>
                    <p style={{ color: "#22B8CF" }}>Quinton</p>

                    <h3>Hub Doors</h3>
                    <p style={{ color: "#22B8CF" }}>Quinton</p>
                    <p style={{ color: "#FF4D6D" }}>Annette</p>
                    <p style={{ color: "#51CF66"}}>Katalina</p>

                    <h3>Game Room</h3>
                    <p style={{ color: "#4C6EF5" }}>Spencer</p>

                    <h3>Flappy Goobert</h3>
                    <p style={{ color: "#FFD43B" }}>Joseph</p>

                    <h3>Snake</h3>
                    <p style={{ color: "#FFD43B" }}>Joseph</p>

                    <h3>Feast Fest</h3>
                    <p style={{ color: "#FF4D6D" }}>Annette</p>

                    <h3>Pipelined</h3>
                    <p style={{ color: "#22B8CF" }}>Quinton</p>

                    {/* SFX */}
                    <h2>Sound Effects</h2>
                    <p>Freesound / freesound.org</p>
                    <p>Myinstants / myinstants.com</p>
                    <p>Sound Effect Database / YouTube</p>

                    {/* Music */}
                    <h2>Music</h2>
                    <p>Friday Night (Yakuza 0) / SEGA, Kensuke Inage, Yoshihiro Arai</p>
                    <p>moodmode / pixabay.com</p>
                    <h3>Title Music / Main Theme / Dungeon Dash</h3>
                    <p style={{ color: "#4C6EF5" }}>Spencer</p>
                    <h3>Bedroom / Pipelined / Shop</h3>
                    <p style={{ color: "#22B8CF" }}>Quinton</p>

                    <h2>Fonts</h2>
                    <p>Pixelify Sans / Google Fonts</p>
                    <p>Courier New</p>

                    {/* Special Thanks */}
                    <h2>Special Thanks To...</h2>
                    <p>Ezmerelda</p>
                    <p>Vargus</p>
                    <p>Conan</p>


                    {/* Final message in purple */}
                    <h2 style={{ color: "#BE4BDB" }}>
                        Thanks for playing!
                    </h2>
                </div>
            </div>
        </section>
    );
}
