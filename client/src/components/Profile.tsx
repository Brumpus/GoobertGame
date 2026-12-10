import React, { use, useEffect, useRef, useState, type MouseEventHandler } from "react";
import useServer, { encodeDisplayGoobert, parseDisplayGoobert } from "../ServerContext";
import { createAccount, getUserByPid, getUserByUsername, updateProfile, updateUser, type DisplayGoobertData } from "../saveLoadGoobert";
import Goobert, { DisplayGoobert, type Accessories, type Goobert as GoobertType } from "../Goobert";
import useGooberts, { renderGoobert } from "../GoobertContext";
import { load, rooms } from "../App";
import { AccessoriesBack, AccessoriesFront } from "../Accessories";


export function SignIn({profileVisible, setProfileVisible}: any) {
    const { pid, updateUser } = useServer();
    const [ userText, setUserText ] = useState("");
    const userRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);
    const [ passwordText, setPasswordText ] = useState("");


    return (
    <div id="profile">
        <div className="profile-header">
            <span id="close-profile" onClick={() => setProfileVisible(0)}>x</span>
            Profile
        </div>
        <div className="profile-body">
            <div className="profile-section"> 
                <label htmlFor="username">Username: </label>
                <input id="username" ref={userRef} onChange={e => setUserText(e.target.value)} />
            </div>
            <div className="profile-section">
                <label htmlFor="password">Password: </label>
                <input id="password" ref={passwordRef} onChange={e => setPasswordText(e.target.value)} />
            </div>
            {Math.floor(profileVisible) == 1 && <>
                <button className="profile-selection profile-submit" onClick={async () => {
                    const user = await getUserByUsername(userText, passwordText);
                    console.log(user);
                    if(user) {
                        updateUser(user.pid, user.username, user.initialized);

                        userRef.current!.value = "";
                        passwordRef.current!.value = "";

                        setProfileVisible(3);
                    } else {
                        setProfileVisible(1.5);
                    }
                }}>
                    Log in
                </button>
                {profileVisible > 1 &&
                <div className="user-taken">
                    Incorrect username or password
                </div>
                }
                <div>
                    Don't have an account? &nbsp;
                    <span className="sign-up-selector" onClick={() => {
                        setProfileVisible(2);

                        userRef.current!.value = "";
                        passwordRef.current!.value = "";
                    }}>
                        Sign up!
                    </span>
                </div>
            </>
            }
            {Math.floor(profileVisible) == 2 && <>
                <button className="profile-selection profile-submit" onClick={async () => {
                    if(pid) {
                        const user = await createAccount(pid, userText, passwordText);
                        console.log(user);
                        if(user) {
                            updateUser(user.pid, user.username, user.initialized);
                            setProfileVisible(3);
                        } else if(userRef.current!.value.length > 0 && passwordRef.current!.value.length > 0) {
                            console.log("incomplete answer");
                            setProfileVisible(2.5);
                        } else {
                            console.log("bad username");
                            setProfileVisible(2.6);
                        }

                        userRef.current!.value = "";
                        passwordRef.current!.value = "";
                    }
                }}>
                    Sign up
                </button>
                {profileVisible > 2 &&
                <div className="user-taken">
                    {profileVisible == 2.5 ? "Username already taken" : "Please input a username and password."}
                </div>
                }
                <div>
                    Already have an account? &nbsp;
                    <span className="sign-up-selector" onClick={() => {
                        setProfileVisible(1);
                        userRef.current!.value = "";
                        passwordRef.current!.value = "";
                    }}>
                        Log in!
                    </span>
                </div>
            </>}
        </div>
    </div>
    );
}


export default function Profile({ setProfileVisible }: any) {
    const { username, updateUser, pid } = useServer();
    const { gooberts, deadGooberts } = useGooberts();
    let [goobertSelector, setGoobertSelector] = useState(0);
    let [userGoobert, setUserGoobert] = useState<DisplayGoobert>();

    useEffect(() => {
        if(pid) {
            getUserByPid(pid).then(user => {
                if(user && user.profile) {
                    setUserGoobert(parseDisplayGoobert(user.profile));
                }
            });
        }
    }, [username]);
    

    return (
        <>
        
            <div id="profile">
                <div className="profile-top">
                    <span id="close-profile" onClick={() => setProfileVisible(0)}>x</span>
                    <div className="icon" onClick={() => {
                        setGoobertSelector(1);
                    }}>
                        <div className="goobert" style={{position: "relative", scale: 1.5, top: "1em"}}>
                        {userGoobert ? 
                            <>
                                {userGoobert.accessories && <AccessoriesBack {...userGoobert.accessories} />}
                                <div className="goobert-container">
                                    <DisplayGoobert {...userGoobert} />
                                </div>
                                {userGoobert.accessories && <AccessoriesFront {...userGoobert.accessories} />}
                            
                            </>
                        : 
                            <div className="goobert-container">
                                <DisplayGoobert name={""} id={""} x={0} y={0} bodyType={0} bodyColor={0} legType={0} legColor={0} eyeType={0} mouthType={0} eyeExpression={0} mouthExpression={0} isDragged={false}  />
                            </div>
                        }
                        </div>
                                    
                    </div>
                    <div className="username">
                        {username} <br />
                        Save Slot {localStorage.getItem("currentSlot")}
                    </div>
                </div>

                <hr />

                <ul className="stats">
                    <li>Gooberts: {gooberts.filter(goob => !goob.isMutant).length}</li>
                    <li>Current Mutants: {gooberts.filter(goob => goob.isMutant).length}</li>
                    <li>Gooberts Killed: {deadGooberts.length}</li>
                </ul>

                <hr />

                <button onClick={() => {
                    if(confirm("Are you sure? This will reset the game until you log in again.")) {
                        updateUser("", "", "000");
                        localStorage.clear();
                        load(rooms.menu);

                        location.reload();
                    }

                }}>
                    Log Out
                </button>

            </div>
            {goobertSelector && 
                <GoobertList  close={() => setGoobertSelector(0)} setUserGoobert={setUserGoobert} />
            }
        </>
    );
}


type ListProps = {
    setUserGoobert: React.Dispatch<React.SetStateAction<DisplayGoobert | undefined>>;
    close: MouseEventHandler<HTMLDivElement>;
}
function GoobertList(props: ListProps) {
    let { gooberts } = useGooberts();
    const { pid } = useServer();
    // Only render at most 5 gooberts at once
    let list =  gooberts.filter((goobert, i) => {
        return goobert.room === rooms.hub
    })
    list.length = Math.min(list.length, 5);
    return (
        <div id="goobert-list">
            <div className="list-element header">
                Select Goobert
                <div className="close" onClick={props.close}>x</div>
            </div>
            {
                // Filter gooberts to only display the ones on the current room
                list.map((goobert, i) => {
                    // Create a goobert for each object stored in this room
                    return (
                        <div className="list-element" 
                            onClick={(e) => {
                                console.log(goobert);
                                props.setUserGoobert({...goobert, accessories: {...(goobert as Accessories)}, x: 0, y: 0});
                                updateProfile(pid, goobert);
                                props.close(e);
                            }}
                            key={"game-" + goobert.id}
                        >
                            <Goobert
                                {...goobert}
                                isUi={true}
                                x={0}
                                y={0}
                            />
                            {goobert.name}
                        </div>
                    );
                })
            }
        </div>
    );
}