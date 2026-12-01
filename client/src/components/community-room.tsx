import React, { useEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import { doorOpenSound, goobertClickSound } from "./audio";
import { load, rooms } from "../App";
import useGooberts from "../GoobertContext";
import useServer, { encodeDisplayGoobert } from "../ServerContext";
import { DisplayGoobert, SPRITE_SIZE } from "../Goobert";
import "../styles/community-room.css"

interface Message {
    id: string;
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

function Chat() {
    const [isVisible, setIsVisible] = useState<boolean>(false);
    const [text, setText] = useState<string>('');
    const {sendMessage} = useServer();

    const handleToggle = () => {
        setIsVisible((prev) => !prev);
    };

    const [messages, setMessages] = useState<Message[]>([
        {
        id: '1',
        text: 'Welcome to Club Goobert! Please chat respectfully',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
    ]);

    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    // Auto-scroll to the latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = () => {
        console.log("Sending message");
        if (!text.trim()) return;

        sendMessage("chat", text); //ADD SERVER STUFF PARSEMESSAGE AND SERVERCONTEXT GOTTA SEND THE MESSAGE TO ALL USERS!!!
        const newMessage: Message = {
            id: Date.now().toString(),
            text: text.trim(),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        console.log(newMessage);

        setMessages((prev) => [...prev, newMessage]);
        setText('');
    };

    const handleKeyDown = (Daniel: KeyboardEvent) => {
            if(Daniel.key == "Enter") {
                handleSendMessage();
            }
    
            // Don't allow number inputs so as to keep ids accurate
            if("0123456789".includes(Daniel.key)) Daniel.preventDefault();
        }
    
    
    return (
        <div className="chat">
                <button className="btn btn-danger message-btn" id="chat-button" type="button" onClick={handleToggle}>
                    {isVisible ? 'Hide Chat' : 'Open Chat'}
                </button>

                {/* 3. Conditionally render the textbox */}
                {isVisible && (
                    <div>
                        <div className="messages">
                            {messages.map((msg) => (
                                <div key={msg.id}>
                                    <div className="message">&nbsp;{msg.text} <span className="message-time">{msg.timestamp}</span></div>
                                </div>
                            ))}
                        </div>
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

    useEffect(() => {
        position.current = {x: props.x, y: props.y};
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
        sendMessage("update-goobert", encodeDisplayGoobert({...props, isDragged: true}));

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
            {...props, isDragged: true, x: position.current.x, y: position.current.y}
        ));
    };

    const move = (newX: number, newY: number) => {
        let boundedX = Math.max(0, newX);
        let boundedY = Math.max(0, newY);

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
        sendMessage("update-goobert", encodeDisplayGoobert({...props, isDragged: false}));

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



    return (
        <div className="goobert-container" style={{
                left: position.current.x,
                top: position.current.y,
                overflow: "visible"
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}

        >
            <div className="goobert-container">
                <DisplayGoobert {...props} />
            </div>
            {isVisible &&
            <div className="ui-goobert-name"> 
                {props.name} 
            </div>
            }
        </div>
    );
}