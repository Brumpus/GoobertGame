
'use strict';

import React, {
    useEffect,
    useRef,
    useState,
    type PointerEvent,
    type Ref
} from "react";

import useGooberts, { type GoobertAppearance, type GoobertStats } from "./GoobertContext";
import { goobertClickSound, mutantClickSound } from "./components/audio";
import { rooms } from "./App";
import { getMutantAsset, MutantType } from "./Mutant";
import { assetPath } from "./assetPath";

import ThoughtBubble from "./components/thought-bubble";
import { AccessoriesBack, AccessoriesFront } from "./Accessories";
import useServer, { encodeDisplayGoobert } from "./ServerContext";
import { handleEmotion } from "./globalTick";

const BODY_SPRITE_SHEET = assetPath("images/goobert-parts/208-tamagotchi-bodies.webp");
const LEG_SPRITE_SHEET = assetPath("images/goobert-parts/208-tamagotchi-legs.webp");
const EYES_SPRITE_SHEET = assetPath("images/goobert-parts/208-tamagotchi-eyes.webp");
const MOUTH_SPRITE_SHEET = assetPath("images/goobert-parts/208-tamagotchi-mouths.webp");


export const SPRITE_SIZE = 64;
const DOOR_DISTANCE = 20;

const AI_FPS = 60;

export type DisplayGoobert = {
    name: string;
    id: string;
    x: number;
    y: number;

    bodyType: number;
    bodyColor: number;
    legType: number;
    legColor: number;
    eyeType: number;
    mouthType: number;
    eyeExpression: number;
    mouthExpression: number;

    accessories?: Accessories;
    isDragged: boolean;
}
export type Accessories = {
    hatType: number;
    hatStyle: number;
    maskType: number;
    maskStyle: number;
    extraType: number;
    extraStyle: number;
}
export type Goobert = DisplayGoobert & GoobertStats & {
    room: string;

    isUi: boolean;
    styleGoobert?: boolean;
    className?: string;
    isMutant: boolean;
    mutantType?: MutantType;

    eat?: Function;
    sleep?: Function;
    entertain?: Function;
    bathe?: Function;

    onGoobertSelected?: Function;

    hatType?: number;
    hatStyle?: number;
    maskType?: number;
    maskStyle?: number;
    extraType?: number;
    extraStyle?: number;

    // State variables
    sleeping: number;
    isDragged: boolean;
    waitTime: number;
    target: {x: number, y: number} | string | null // id is for mutants
};
export type Corpse = {
    name: string;
    id: string;

    bodyType: number;
    bodyColor: number;
    legType: number;
    legColor: number;
    eyeType: number;
    mouthType: number;
    eyeExpression: number;
    mouthExpression: number;
}

/*
 * Tracks the Goobert's current position while dragging.
 * Refs store the latest position without waiting for React to rerender.
 * This helps prevent dragging from stopping or jumping unexpectedly.
 */
export default function Goobert(props: Goobert): React.JSX.Element {
    const { pid, sendMessage } = useServer();
    const { getGoobertById, gooberts } = useGooberts();
    const position = useRef({
        x: props.x ?? 0,
        y: props.y ?? 0
    });


    const movedRef = useRef(false);

    const dragStartRef = useRef({
        pointerX: 0,
        pointerY: 0,
        x: props.x ?? 0,
        y: props.y ?? 0
    });

    const {
        updatePosition, 
        updateProp, 
        doorRefs 
    
    } = useGooberts();

    /*
    * Synchronizes the Goobert's displayed position with GoobertContext.
    * This ensures external position updates are reflected on screen...
    * including when a Goobert moves between rooms.
    */
    useEffect(() => {
        const nextPosition = {
            x: props.x ?? 0,
            y: props.y ?? 0
        };

        position.current = nextPosition;
        position.current = (nextPosition);
    }, [props.x, props.y]);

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

    /*
    * Checks whether two rectangular areas overlap.
    * Used to detect collisions with doors and nearby objects.
    */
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

    /*
    * Prevents Gooberts from occupying the same space as Hub doors.
    * The tree is excluded so Gooberts can walk in front of it.
    */
    const overlapsDoor = (x: number, y: number): boolean => {
        if (props.room !== rooms.hub) return false;

        const hub = document.querySelector(".hub");
        if (!hub) return false;

        const goobertRect = getGoobertRect(x, y);

        const doors = hub.querySelectorAll(
            "#sleep-door, #game-door, #shop-door, #leave-door, #dungeon-door, #graveyard-arrow"
        );

        return Array.from(doors).some(door => {
            return overlaps(
                goobertRect,
                door.getBoundingClientRect()
            );
        });
    };
    const overlapsBed = (x: number, y: number): boolean | Element[] => {
        if (props.room !== rooms.bedroom) return false;

        const bedroom = document.querySelector(".bedroom");
        if (!bedroom) return false;

        const goobertRect = getGoobertRect(x, y);

        const beds = bedroom.querySelectorAll(
            ".bedroom-bed-button"
        );

        return Array.from(beds).filter(door => {
            if(overlaps(
                goobertRect,
                door.getBoundingClientRect()
            )) return true;
            return false;
        });
    };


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
            const activeRoom = props.room === rooms.hub
                ? document.querySelector(".hub")
                : document.querySelector(".game-room, .bedroom, .shop");

            if (activeRoom && !activeRoom.contains(door)) {
                continue;
            }

            const doorRect = door.getBoundingClientRect();

            // Check whether Goobert is close enough.
            if (!overlaps(goobertRect, doorRect, DOOR_DISTANCE)) {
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
    * Updates the Goobert's position while enforcing movement boundaries.
    * Keeps Gooberts within the Hub, prevents door overlap, and restricts
    * desktop movement to the ground area.
    *
    * Mobile uses different boundaries to support the responsive layout.
    */
    const move = (newX: number, newY: number) => {
        const hub = document.querySelector(".hub");

        let boundedX = Math.max(0, newX);
        let boundedY = Math.max(0, newY);

        if (props.room === rooms.hub && hub) {
            /*
            * Adjusts Goobert movement boundaries for mobile screens.
            * Mobile uses the visible Hub height instead of its scrollable height
            * to prevent Gooberts from being dragged off-screen.
            * Desktop keeps its original movement boundaries.
            */
            const isMobile = window.innerWidth <= 768;
            const maxX = Math.max(
                0,
                hub.clientWidth - SPRITE_SIZE
            );

            const maxY = Math.max(
                0,
                (isMobile ? hub.clientHeight : hub.scrollHeight) - SPRITE_SIZE
            );

            boundedX = Math.min(boundedX, maxX);
            boundedY = Math.min(boundedY, maxY);

            // Keep Gooberts on the ground on desktop.
            // Mobile uses a different, responsive Hub layout.
            if (window.innerWidth > 768) {
                boundedY = Math.max(
                    Math.min(0, maxY),
                    boundedY
                );
            }

            // Keep desktop door collision behavior.
            // Allow Goobert to approach doors on mobile.
            if (
                window.innerWidth > 768 &&
                overlapsDoor(boundedX, boundedY)
            ) {
                return;
            }
        }

        const nextPosition = {
            x: boundedX,
            y: boundedY
        };

        position.current = nextPosition;
        position.current = (nextPosition);

        updatePosition(props.id, boundedX, boundedY);

        return true;
    };

    if(props.sleeping) {
        const bedroom = document.querySelector(".bedroom");
        if(bedroom) {
            const beds = bedroom.querySelectorAll(
                ".bedroom-bed-button"
            );
            const bed = beds[props.sleeping - 1]!.getBoundingClientRect()
            position.current.x = bed.left + bed.width / 2 - 32;
            position.current.y = bed.top + 30;
        }

    }


   // =========== GOOBERT DRAGGING ===========

    /*
    * Starts dragging when the player presses a Goobert.
    * Captures pointer events so dragging continues even when the
    * pointer moves outside the Goobert's sprite.
    */
    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if(props.isUi) return;
        if (props.sleeping > 0) {
            // Play the appropriate sound when waking a Goobert.
            if (props.isMutant) {
                mutantClickSound.play();
            } else {
                goobertClickSound.play();
            }

            updateProp(props.id, "sleeping", 0);
        }
        if (props.isUi) return;

        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);

        updateProp(props.id, "isDragged", true);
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
        if (!props.isDragged) return;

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
    };

    /*
    * Ends dragging whespeedn the player releases the Goobert.
    * A normal click opens the Goobert's interaction UI.
    * If dragged near a door, the Goobert transfers to that room.
    */
    const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
        if (!props.isDragged) return;

        updateProp(props.id, "isDragged", false);

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }

        if (!movedRef.current) {

            // Play the appropriate click sound.
            if (props.isMutant) {
                mutantClickSound.play();
            } else {
                goobertClickSound.play();
            }

            if(props.onGoobertSelected) props.onGoobertSelected();
            return;
        }

        // Transfer the Goobert if released near a door.
        const doorKey = findNearbyDoor(
            position.current.x,
            position.current.y
        );

        if (doorKey) moveRooms(doorKey);

        const bed = overlapsBed(position.current.x, position.current.y); 
        if(Array.isArray(bed) && bed.length > 0) {
            const bedroom = document.querySelector(".bedroom")!;
            const beds = bedroom.querySelectorAll(
                ".bedroom-bed-button"
            );
            goToBed(Array.from(beds).indexOf(bed[0]!));
        }

        
    };
    const moveRooms = (doorKey: string) => {
        let roomKey = String(doorKey);

        if (roomKey.includes("Hub")) {
            roomKey = "hub";
        }

        const destination = roomKey as keyof typeof rooms;


        // Reject invalid room destinations.
        if (!Object.prototype.hasOwnProperty.call(rooms, destination)) {
            return;
        }
        if(roomKey.includes("community") && 
            (props.isMutant || 
            gooberts.filter(goobert => goobert.room == rooms.community).length > 0)
        ) return;

        
        updateProp(props.id, "room", rooms[destination]);
        
        if(roomKey.includes("community") && pid) {
            let goobert = getGoobertById(props.id)!;
            goobert.isDragged = false;
            handleEmotion(goobert.id);

            sendMessage("update-goobert", encodeDisplayGoobert(goobert));
        }


        // Spawn the Goobert within the visible destination area.
        const hub = document.querySelector(".hub");

        /*
         * Uses the Hub's dimensions when spawning Gooberts.
         * Prevents Gooberts from spawning outside the mobile display
         * while preserving desktop spawning boundaries.
         */
        const isMobile = window.innerWidth <= 768;

        const width = rooms.hub.includes(destination)  && hub
            ? hub.clientWidth
            : window.innerWidth;

        const height = rooms.hub.includes(destination) && hub
            ? hub.clientHeight
            : window.innerHeight;

        const spawnX = Math.random() *
            Math.max(0, width - SPRITE_SIZE);

        const minY = rooms.hub.includes(destination) && !isMobile
            ? Math.min(550, Math.max(0, height - SPRITE_SIZE))
            : 0;

        const spawnY = minY + Math.random() *
            Math.max(0, height - SPRITE_SIZE - minY);

        updatePosition(props.id, spawnX, spawnY);

    } 
    const goToBed = (bed: number) =>   {
        console.log(bed);
        updateProp(props.id, "sleeping", bed + 1);
    }

    
    // Resets dragging if the browser interrupts the pointer interaction.
    const handlePointerCancel = () => {
        updateProp(props.id, "isDragged", true);
        movedRef.current = false;
    };

    return (
        <div className="goobert"
            style={{
                left: `${position.current.x}px`,
                top: `${position.current.y}px`,
                touchAction: "none",
                position: props.isUi ? "relative" : "absolute"
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
        >
            {!props.isUi && !props.isMutant && (
                <ThoughtBubble 
                    fullness={props.fullness}
                    awakeness={props.awakeness}
                    entertainment={props.entertainment}
                    cleanliness={props.cleanliness}
                    
                    sleeping={props.sleeping}
                />
            )}

            {(!props.isUi || props.styleGoobert) && <AccessoriesBack
                hatType={props.hatType ?? 0}
                hatStyle={props.hatStyle ?? 0}
                maskType={props.maskType ?? 0}
                maskStyle={props.maskStyle ?? 0}
                extraType={props.extraType ?? 0}
                extraStyle={props.extraStyle ?? 0}
            />}
            <div
                className={`goobert-container ${props.className ?? ""}`}
            >
                
                <img/>
                {props.isMutant && props.mutantType !== undefined ? (
                    <img
                    src={getMutantAsset(props.mutantType)}
                    draggable={false}
                    />
                ) : (
                    <DisplayGoobert 
                        {...props}
                    />
                )}

            </div>
            {(!props.isUi || props.styleGoobert) && <AccessoriesFront
                hatType={props.hatType ?? 0}
                hatStyle={props.hatStyle ?? 0}
                maskType={props.maskType ?? 0}
                maskStyle={props.maskStyle ?? 0}
                extraType={props.extraType ?? 0}
                extraStyle={props.extraStyle ?? 0}
            />}
        </div>
    );
}

export function DisplayGoobert({accessories, ...props}: DisplayGoobert) {
    return (
        <>  
            <img
                src={LEG_SPRITE_SHEET}
                draggable={false}
                style={{
                    left: `${props.legColor * -64}px`,
                    top: `${props.legType * -64}px`
                }}
            />

            <img
                src={BODY_SPRITE_SHEET}
                draggable={false}
                style={{
                    left: `${props.bodyColor * -64}px`,
                    top: `${props.bodyType * -64}px`
                }}
            />

            <img
                src={MOUTH_SPRITE_SHEET}
                draggable={false}
                style={{
                    left: `${props.mouthExpression * -64}px`,
                    top: `${props.mouthType * -64}px`
                }}
            />

            <img
                src={EYES_SPRITE_SHEET}
                draggable={false}
                style={{
                    left: `${props.eyeExpression * -64}px`,
                    top: `${props.eyeType * -64}px`
                }}
            />
        </>
    );
}