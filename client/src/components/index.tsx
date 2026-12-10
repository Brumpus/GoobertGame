"use strict";
import "../styles/index.css";
import React, { useEffect, useState } from "react";
import { indexClickSound, indexHoverSound } from "./audio";
import Credits from "./credits";
import { load, rooms } from "../App";
import useGooberts from "../GoobertContext";
import { getUserByPid, deleteSaveSlot } from "../saveLoadGoobert";
import useServer from "../ServerContext";
import Profile, { SignIn } from "./Profile";
import { assetPath } from "../assetPath";

/*
 * Gooberts Main Menu
 * React switches between Menu and Credits without reloading.
 * All audio is handled by components/audio.ts using Howler.js.
 */

export default function MainMenu(): React.JSX.Element {
    let [screen, setScreen] = useState("menu");
    let { doorRefs, loadSlot, newGame } = useGooberts();
    let { pid, username } = useServer();
    let [ profileVisible, setProfileVisible ] = useState(0);

    const [initialized, setInitialized] = useState("");
    const [selectedDeleteSlot, setSelectedDeleteSlot] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    /*=====MENU NAVIGATION=====*/

    // Open the Credits screen.
    let showCredits = () => {
        indexClickSound.play();
        setScreen("credits");
    }

    // Return to the Main Menu.
    function showMenu() {
        indexClickSound.play();
        setScreen("menu");
    }

    let { gooberts } = useGooberts();

    /*=====RETRIEVE SAVE STATUS=====*/

    useEffect(() => {
        getUserByPid(pid).then((data) => {
            const initialized = data?.initialized;

            // Debug save slot status.
            console.log("Save slot status:", initialized);

            if (initialized)
                setInitialized(initialized);
        });
    }, [pid]);

    /*=====SAVE STATUS VALIDATION=====*/

    // Checks whether the server has returned a valid save status.
    function isSaveStatusValid(): boolean {

        // There must be exactly three save slots.
        if (initialized.length !== 3) {
            return false;
        }

        // Each save slot must contain either a 0 or a 1.
        for (let i = 0; i < initialized.length; i++) {
            if (initialized.charAt(i) !== "0" && initialized.charAt(i) !== "1") {
                return false;
            }
        }

        return true;
    }

    /*=====SAVE SLOT DELETION=====*/

    async function confirmDeleteSave() {

        // Verify that a save slot has been selected.
        if (selectedDeleteSlot === null || isDeleting) {
            return;
        }

        setIsDeleting(true);
        setDeleteError("");

        try {
            const updatedStatus = await deleteSaveSlot(pid, selectedDeleteSlot);

            if (typeof updatedStatus === "string") {

                // Remove the local backup of the deleted save.
                localStorage.removeItem("slot" + selectedDeleteSlot);

                // Update the save selector.
                setInitialized(updatedStatus);

                // Close the confirmation popup.
                setSelectedDeleteSlot(null);

            } else {
                setDeleteError("Unable to delete save. Please try again.");
            }

        } catch (error) {
            console.log(error);
            setDeleteError("Unable to delete save. Please try again.");

        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <>
            {/* Prevent interaction while a confirmation popup is open */}
            <main className={`${screen.includes("confirm") || selectedDeleteSlot !== null ? "no-select" : ""} main-menu`}>

                {screen.includes("menu") ? (
                    <>
                        <div className="hamburger-menu-container" style={{
                            position: "absolute",
                            top: "-3em"
                        }}>
                            <button
                                type="button"
                                className="burger-profile-button"
                                onClick={() => {
                                    console.log(profileVisible);
                                    if(username) {
                                        setProfileVisible(3)
                                    } else {
                                        setProfileVisible(1);
                                    }
                                }}>
                                <img
                                src={assetPath("images/goobert-parts/Transparent-BG.webp")}/>
                            </button>
                        </div>
                        {/* Animated Gooberts logo */}
                        <div className="row">
                            <div className="col text-center">
                                <img
                                    src="images/index/Gooberts_Logo_text.webp"
                                    alt="Gooberts"
                                    id="game-title"
                                    className="img-fluid"
                                />
                            </div>
                        </div>

                        {/* Continue Game */}
                        <div className="row justify-content-center my-3">
                            <div
                                className="col-10 col-md-6 col-lg-3"
                                ref={doorRefs.menuHub}
                            >
                                <button
                                    className={
                                        `btn btn-continue menu-button w-100
                                        ${!initialized || parseInt(initialized) == 0 ? "no-select" : ""}`
                                    }
                                    id="continue"
                                    onMouseEnter={() => indexHoverSound.play()}
                                    onClick={() => {
                                        indexClickSound.play();
                                        setScreen("menu-load");
                                    }}
                                >
                                    Continue Game

                                    {gooberts.filter((goobert) => goobert.room == rooms.menu).length > 0 &&
                                        <div className="hint">
                                            <br />
                                            Drag gooberts here to bring them back to the game!
                                        </div>
                                    }
                                </button>
                            </div>
                        </div>

                        {/* New Game */}
                        <div className="row justify-content-center my-3">
                            <div className="col-10 col-md-6 col-lg-3">
                                <button
                                    className="btn btn-new-game menu-button w-100"
                                    onMouseEnter={() => indexHoverSound.play()}
                                    onClick={() => {
                                        indexClickSound.play();
                                        setScreen("menu-load-new");
                                    }}
                                >
                                    New Game
                                </button>
                            </div>
                        </div>

                        {/* Credits screen */}
                        <button
                            type="button"
                            className="btn btn-credits menu-button btn-lg position-fixed bottom-0 start-0 m-5"
                            onMouseEnter={() => indexHoverSound.play()}
                            onClick={showCredits}
                        >
                            Credits
                        </button>

                        {/* Game save state selectors */}
                        {screen.includes("load") &&
                            <div id="save-selector">

                                {/* Close save selector */}
                                <button
                                    type="button"
                                    id="close-selector"
                                    aria-label="Close save selector"
                                    onMouseEnter={() => indexHoverSound.play()}
                                    onClick={() => {
                                        indexClickSound.play();
                                        setScreen("menu");
                                    }}
                                >
                                    X
                                </button>

                                {/* Save selector title */}
                                <h2 className="save-selector-title">
                                    {screen.includes("new") ? "New Game" : "Continue Game"}
                                </h2>

                                {/* Generate all three save slots */}
                                {[1, 2, 3].map((slot) => (
                                    <div className="save-slot-row" key={slot}>

                                        {/* Save slot */}
                                        <div
                                            className={
                                                `selector-option
                                                ${screen.includes("new") ||
                                                initialized.charAt(slot - 1) === "1"
                                                    ? ""
                                                    : "no-select"}`
                                            }
                                            onMouseEnter={() => indexHoverSound.play()}
                                            onClick={() => {

                                                // Wait for valid save information.
                                                if (!isSaveStatusValid()) {
                                                    return;
                                                }

                                                indexClickSound.play();

                                                // New game selector.
                                                if (screen.includes("new")) {
                                                    setScreen("menu-load-new-confirm-" + slot);

                                                } else if (initialized.charAt(slot - 1) === "1") {

                                                    // Continue game selector.
                                                    loadSlot(slot);
                                                    load(rooms.hub);
                                                }
                                            }}
                                        >
                                            Save Slot {slot}

                                            {/* Display whether the save slot is empty */}
                                            {isSaveStatusValid() &&
                                                initialized.charAt(slot - 1) === "0" &&
                                                <span className="empty-save-label">
                                                    Empty
                                                </span>
                                            }
                                        </div>

                                        {/* Delete save button */}
                                        {screen === "menu-load" &&
                                            initialized.charAt(slot - 1) === "1" &&

                                            <button
                                                type="button"
                                                className="delete-save-button"
                                                title={"Delete Save Slot " + slot}
                                                aria-label={"Delete Save Slot " + slot}
                                                onMouseEnter={() => indexHoverSound.play()}
                                                onClick={() => {
                                                    indexClickSound.play();
                                                    setDeleteError("");
                                                    setSelectedDeleteSlot(slot);
                                                }}
                                            >
                                                X
                                            </button>
                                        }

                                        {/* Maintain alignment for empty save slots */}
                                        {screen === "menu-load" &&
                                            initialized.charAt(slot - 1) !== "1" &&
                                            <div className="delete-save-placeholder" />
                                        }

                                    </div>
                                ))}
                            </div>
                        }
                    </>
                ) : (
                    <Credits
                        onBack={showMenu}
                        onHover={() => indexHoverSound.play()}
                    />
                )}
            </main>

            {/* New Game confirmation popup */}
            {screen.includes("new-confirm") &&
                <div id="selector-confirm">

                    {/* Check whether the selected save is occupied */}
                    {initialized.charAt(parseInt(screen.slice(-1)) - 1) === "1" ? (
                        <>
                            Overwrite Save Slot {screen.slice(-1)}?

                            <p className="delete-warning">
                                All existing progress in this save will be permanently deleted.
                            </p>
                        </>
                    ) : (
                        <>
                            Start New Game?

                            <p className="delete-warning">
                                Create a new game in Save Slot {screen.slice(-1)}.
                            </p>
                        </>
                    )}

                    <button
                        className="button confirm yes"
                        onClick={async () => {
                            await newGame(parseInt(screen.slice(-1)));
                            load(rooms.hub);
                        }}
                    >
                        Yes
                    </button>

                    <button
                        className="button confirm no"
                        onClick={() => setScreen("menu-load-new")}
                    >
                        No
                    </button>

                </div>
            }

            {profileVisible && 
            (profileVisible < 3 ? 
                <SignIn profileVisible={profileVisible} setProfileVisible={setProfileVisible} /> 
            : 
                <Profile setProfileVisible={setProfileVisible} />)
            }

            {/* Delete save confirmation popup */}
            {selectedDeleteSlot !== null &&
                <div id="selector-confirm" className="delete-confirm">

                    Delete Save Slot {selectedDeleteSlot}?

                    <p className="delete-warning">
                        All progress in this save will be permanently deleted.
                    </p>

                    {deleteError &&
                        <p className="delete-warning">
                            {deleteError}
                        </p>
                    }

                    <button
                        className="button confirm yes"
                        disabled={isDeleting}
                        onClick={confirmDeleteSave}
                    >
                        {isDeleting ? "Deleting..." : "Yes"}
                    </button>

                    <button
                        className="button confirm no"
                        disabled={isDeleting}
                        onClick={() => setSelectedDeleteSlot(null)}
                    >
                        No
                    </button>

                </div>
            }
        </>
    );
}