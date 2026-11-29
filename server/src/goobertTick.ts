import { arrived, Bounds, Point, randomTarget, step } from "./GoobertAI";
import { DisplayGoobertData } from "./server";

export const GOOBERT_VELOCITY = 0.005; 
const SPRITE_SIZE = 64 / 1920;
export default function goobertTick(goobert: DisplayGoobertData): DisplayGoobertData {
    
    // Skip wandering behavior if the Goobert is being dragged or waiting.
    if (goobert.isDragged) {
        return goobert;
    }

    // Decrease the wait time before selecting a new wandering target.
    if(!goobert.waitTime) goobert.waitTime = 0;
    if (goobert.waitTime > 0) {
        goobert.waitTime -= 1;
        return goobert;
    }

    // If no target is set, generate a new random target within the wandering bounds.
    if (!goobert.target) {
        goobert.target = randomTarget(getWanderBounds(goobert));
        // console.log(goobert.target, {goobertX: goobert.x, goobertY: goobert.y});
        return goobert;
    }

    // Move the Goobert towards the current target. 
    // If it has arrived, reset the target and set a new wait time.
    if (arrived({x: goobert.x, y: goobert.y}, goobert.target as Point)) {
        goobert.target = null;
        goobert.waitTime = 20 + Math.floor(Math.random() * 60);
        return goobert;
    }

    const next = step({x: goobert.x, y: goobert.y}, goobert.target as Point, GOOBERT_VELOCITY);
    const worked = move(goobert, next.x, next.y);

    // If the move was unsuccessful due to boundaries, reset the target 
    // and set a short wait time before trying again.
    if (!worked) {
        goobert.target = null;
        goobert.waitTime = 25 + Math.random() * 120;
    }
        
    return goobert;
}

const move = (goobert: DisplayGoobertData, newX: number, newY: number) => {
    let boundedX = Math.max(0, newX);
    let boundedY = Math.max(0, newY);

    goobert.x = boundedX 
    goobert.y = boundedY;

    return true;
};

const getWanderBounds = (goobert: DisplayGoobertData): Bounds => {
    // Default wandering boundaries for other rooms
    return {
        minX: 0,
        maxX: Math.max(0, 1 - SPRITE_SIZE),
        minY: 0,
        maxY: Math.max(0, 1 - SPRITE_SIZE)
    };
};
