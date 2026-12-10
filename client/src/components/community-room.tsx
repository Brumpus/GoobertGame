import React, { useEffect, useRef, useState, type PointerEvent, type KeyboardEvent, type ReactElement } from "react";
import { doorOpenSound, goobertClickSound } from "./audio";
import { load, rooms } from "../App";
import useGooberts from "../GoobertContext";
import useServer, { encodeDisplayGoobert } from "../ServerContext";
import { DisplayGoobert, SPRITE_SIZE } from "../Goobert";
import { AccessoriesBack, AccessoriesFront, type AccessoryProps } from "../Accessories";
import "../styles/community-room.css"
import { eyeEmotions } from "../globalTick";

export interface Message {
    user: string;
    text: string;
    timestamp: string;
}

export default function CommunityRoom(props: any) {
    const { doorRefs } = useGooberts();
    const { communityGooberts } = useServer();
    


    return (
        <main id="club" className="club-goobert">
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


            <div id="community-gooberts">
                {
                    communityGooberts.map(goobert =>
                    <CommunityGoobert {...goobert} key={goobert.id} />
                    )
                }
            </div>
            <Chat />
        </main>

    );
}

function Message() {
    const {sendMessage, messages} = useServer();

    return(
        <div className="messages">
            {messages.map((msg, i) => (
                <div key={i} className="row message-row">
                        
                    <div className="message col-10"> <span className="chat-user-name">{msg.user}:
                        </span>&nbsp;{msg.text}</div>
                    <div className="message-time col-2">{msg.timestamp}</div>
                </div>
            ))}
        </div>
    )
}

function Chat() {
    const [isVisible, setIsVisible] = useState<boolean>(false);
    const [text, setText] = useState<string>('');
    const {sendMessage, messages} = useServer();
    const messagesRef = useRef<HTMLDivElement>(null);


    const handleToggle = () => {
        setIsVisible((prev) => !prev);
    };

    const handleSendMessage = () => {
        if (!text.trim()) return;

        const newMessage: Message = {
            user: 'User',
            text: text.trim(),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit'}),
        };
        sendMessage("chat", newMessage); 

        
        setText('');
    };

    const handleKeyDown = (Daniel: KeyboardEvent) => {
        if(Daniel.key == "Enter") {
            handleSendMessage();
        }
    }

    useEffect(() => {
        const container = messagesRef.current;
        if(container) {
            container.scrollTop = container.scrollHeight;
        }
    }, [messages]);
    
    
    return (
        <div className="chat">
                <button className={`btn ${isVisible ? 'btn-danger': 'btn-warning'} message-btn`} id="chat-button" type="button" onClick={handleToggle}>
                    {isVisible ? 'Hide Chat' : 'Open Chat'}
                </button>

                {/* 3. Conditionally render the textbox */}
                {isVisible && (
                    <div>
                        <div className="messenger input-group">
                            <input
                                className="chat-messager"
                                type="text"
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder="  Say something!"
                                onKeyDown={handleKeyDown}
                            /> 
                            <button 
                                type="submit" 
                                disabled={!text.trim()}
                                className="btn btn-primary"
                                onClick={handleSendMessage}>
                                    <i className="bi bi-send-fill"></i>
                            </button>
                        </div>
                        <Message />
                    </div>
                )}
            </div>
    )
}

function CommunityGoobert(props: DisplayGoobert) {
    const [isDragged, setDragged] = useState(false);
    const dragStartRef = useRef({pointerX: 0, pointerY: 0, x: 0, y: 0});
    const movedRef = useRef(false);
    const position = useRef({x: props.x, y: props.y});
    const { sendMessage } = useServer();
    const { doorRefs, gooberts, updateProp } = useGooberts();
    const [eyeExpression, setEyeExpression] = useState(0);

    useEffect(() => {
        setEyeExpression(props.eyeExpression);
    }, [])

    useEffect(() => {
        move(props.x, props.y);
    }, [props.x, props.y]);


    const [isVisible, setVisible] = useState(false);

    useEffect(() => {
        const timeOut = setTimeout(() => {setVisible(false)}, 2000);

        return () => clearInterval(timeOut);
    }, [isVisible]);

   // =========== GOOBERT DRAGGING ===========

    /*
    * Starts dragging when the player presses a Goobert.
    * Captures pointer events so dragging continues even when the
    * pointer moves outside the Goobert's sprite.
    */
    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        sendMessage("update-goobert", encodeDisplayGoobert({...props, ...props.accessories, eyeExpression: eyeEmotions.alarmed, isDragged: true}));

        setDragged(true);
        movedRef.current = false;

        dragStartRef.current = {
            pointerX: event.clientX,
            pointerY: event.clientY,
            x: position.current.x,
            y: position.current.y
        };

    };
    
    /*
    * Calculates movement relative to the original pointer position.
    * Prevents sudden jumps and ignores very small movements so
    * ordinary clicks are not mistaken for dragging.
    */
   const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
       if (!isDragged) return;

        const start = dragStartRef.current;

        const deltaX = event.clientX - start.pointerX;
        const deltaY = event.clientY - start.pointerY;

        if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
            // Prevent drags less than 3px from moving goobert
            movedRef.current = true;
        }

        if (!movedRef.current) return;

        move(
            start.x + deltaX,
            start.y + deltaY
        );

        sendMessage("update-goobert", encodeDisplayGoobert(
            {...props, ...props.accessories, isDragged: true, x: position.current.x, y: position.current.y}
        ));
    };

    const move = (newX: number, newY: number) => {
        const club = document.getElementById("club");

        if (!club) return false;

        // Calculate the maximum movement boundaries.
        const maxX = Math.max(0, club.clientWidth - SPRITE_SIZE);
        const maxY = Math.max(0, club.clientHeight - SPRITE_SIZE);

        // Prevent Gooberts frm being dragged outside the Club.
        const boundedX = Math.min(Math.max(0, newX), maxX);
        const boundedY = Math.min(Math.max(0, newY), maxY);

        const nextPosition = {
            x: boundedX,
            y: boundedY
        };

        position.current = nextPosition;

        return true;
    };

    /*
    * Ends dragging whespeedn the player relepropsases the Goobert.
    * A normal click opens the Goobert's interaction UI.
    * If dragged near a door, the Goobert transfers to that room.
    */
    const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
        if (!isDragged) return;

        setDragged(false);
        sendMessage("update-goobert", encodeDisplayGoobert({...props, eyeExpression: eyeExpression, ...props.accessories, isDragged: false}));

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }

        if (!movedRef.current) {
            // Play the Goobert click sound
            goobertClickSound.play();
            setVisible(true);
            return;
        }

        // Transfer the Goobert if released near a door.
        const doorKey = findNearbyDoor(
            position.current.x,
            position.current.y
        );

        if (doorKey) moveRooms(doorKey);
    };
    const moveRooms = (doorKey: string) => {
        if(gooberts.filter(goobert => goobert.id == props.id).length > 0) {
            // this goobert is part of this client
            updateProp(props.id, "room", rooms.hub);
            sendMessage("remove-goobert", props);
        }
    } 

    /**
    * Updates the Goobert's position while enforcing movement boundaries.
    * Keeps Gooberts within the Hub, prevents door overlap, and restricts
    * desktop movement to the ground area
    * IMPORTANT:
    * Mobile uses different boundaries to support the responsive layout.
    */
    const findNearbyDoor = (x: number, y: number) => {
        const goobertRect = getGoobertRect(x, y);

        const goobertCenterX =
            (goobertRect.left + goobertRect.right) / 2;

        const goobertCenterY =
            (goobertRect.top + goobertRect.bottom) / 2;

        let closestDoor: keyof typeof doorRefs | null = null;
        let closestDistance = Infinity;

        const keys = Object.keys(doorRefs) as (keyof typeof doorRefs)[];

        for (const key of keys) {

            const door = doorRefs[key].current;

            if (!door) continue;

            // Only detect doors in the current room.
            const activeRoom = document.querySelector(".game-room, .bedroom, .shop");

            if (activeRoom && !activeRoom.contains(door)) {
                continue;
            }

            const doorRect = door.getBoundingClientRect();

            // Check whether Goobert is close enough.
            if (!overlaps(goobertRect, doorRect, 20)) {
                continue;
            }

            const doorCenterX =
                (doorRect.left + doorRect.right) / 2;

            const doorCenterY =
                (doorRect.top + doorRect.bottom) / 2;

            const distance = Math.hypot(
                goobertCenterX - doorCenterX,
                goobertCenterY - doorCenterY
            );

            // Select the nearest eligible door.
            if (distance < closestDistance) {
                closestDistance = distance;
                closestDoor = key;
            }
        }

        return closestDoor;
    };

 /*
    * Converts the Goobert's position into viewport coordinates.
    * Accounts for the Hub's position and scrolling so collision
    * detection works across desktop and mobile layouts.
    */
    const getGoobertRect = (x: number, y: number) => {
        const hub = document.querySelector(".hub");

        if (!hub) {
            return {
                left: x,
                right: x + SPRITE_SIZE,
                top: y,
                bottom: y + SPRITE_SIZE
            };
        }

        const hubRect = hub.getBoundingClientRect();

        return {
            left: hubRect.left + x - hub.scrollLeft,
            right: hubRect.left + x - hub.scrollLeft + SPRITE_SIZE,
            top: hubRect.top + y - hub.scrollTop,
            bottom: hubRect.top + y - hub.scrollTop + SPRITE_SIZE
        };
    };

    const overlaps = (
        a: { left: number; right: number; top: number; bottom: number },
        b: { left: number; right: number; top: number; bottom: number },
        padding = 0
    ): boolean => {
        return (
            a.left < b.right + padding &&
            a.right > b.left - padding &&
            a.top < b.bottom + padding &&
            a.bottom > b.top - padding
        );
    };

    /*=====CANCEL DRAGGING=====*/

    const handlePointerCancel = () => {
        setDragged(false);
        movedRef.current = false;

        sendMessage("update-goobert", encodeDisplayGoobert({
            ...props,
            ...props.accessories,
            eyeExpression: eyeExpression,
            isDragged: false,
            x: position.current.x,
            y: position.current.y
        }));
    };

    return (
        <div className="goobert" style={{
                left: position.current.x,
                top: position.current.y,
                overflow: "visible",
                touchAction: "none"
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}

        >
            <AccessoriesBack {...props.accessories as AccessoryProps} />
            <div className="goobert-container">
                <DisplayGoobert {...props} x={0} y={0} />
            </div>
            <AccessoriesFront {...props.accessories as AccessoryProps} />
            {isVisible &&
            <div className="ui-goobert-name"> 
                {props.name} 
            </div>
            }
        </div>
    );

}