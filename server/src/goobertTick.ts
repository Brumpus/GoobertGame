import { arrived, Bounds, Point, randomTarget, step } from "./GoobertAI";
import { community, DisplayGoobertData } from "./server";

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

    handleEmotion(goobert.id);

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


const handleEmotion = (id: string) => {
    const newGooberts = community.map(user => user.goobert);
    const goobert = newGooberts.find(other => other.id === id);
    if(!goobert) return;
    goobert.appearance = goobert.initAppearance;
    const appearance = parseAppearance(goobert.appearance);
    if(!appearance) return;

    // Goobert gets excited when another friendly Goobert is in the same room
    if (community.length > 1) {
        appearance.eyeExpression = (eyeEmotions.excited);
        appearance.mouthExpression = (mouthEmotions.happy);
    }

    if (goobert.isDragged) {
        appearance.eyeExpression = eyeEmotions.alarmed;
    }

    // if(
    //     (goobert.awakeness + goobert.cleanliness + 
    //         goobert.entertainment + goobert.fullness) / 4 > 60
    // ) {
    //     // Fairly well taken care of
    //     appearance.mouthExpression = (mouthEmotions.happy);
    // }

    // if(
    //     (goobert.awakeness + goobert.cleanliness + 
    //         goobert.entertainment + goobert.fullness) / 4 > 90
    // ) {
    //     // Very well taken care of
    //     appearance.eyeExpression = (eyeEmotions.excited);
    // }
    
    // if(goobert.awakeness < 20) {
    //     // Tired
    //     appearance.eyeExpression = (eyeEmotions.judgemental);
    // }

    // if(
    //     (goobert.awakeness + goobert.cleanliness + 
    //         appearance.entertainment + goobert.fullness) / 4 < 20
    // ) {
    //     // Neglected
    //     appearance.mouthExpression = (mouthEmotions.angry);
    //     appearance.eyeExpression = (eyeEmotions.angry);
    // }


    // Goobert becomes angry when very hungry
    // if (goobert.fullness < 20) {
    //     appearance.eyeExpression = (eyeEmotions.angry);
    //     appearance.mouthExpression = (mouthEmotions.angry);
    // }

    goobert.appearance = stringifyAppearance(appearance);
}

type Appearance = {
    bodyType: number;
    bodyColor: number;
    legType: number;
    legColor: number;
    eyeType: number;
    eyeExpression: number;
    mouthType: number;
    mouthExpression: number;
}
export const parseAppearance = (appearance: string) => {
    if(!appearance) return;
    const appearanceArray = appearance.split("_");
    const appearanceProps = {
    bodyType: parseInt(appearanceArray[0]!),
    bodyColor: parseInt(appearanceArray[1]!),
    legType: parseInt(appearanceArray[2]!),
    legColor: parseInt(appearanceArray[3]!),
    eyeType: parseInt(appearanceArray[4]!),
    eyeExpression: parseInt(appearanceArray[5]!),
    mouthType: parseInt(appearanceArray[6]!),
    mouthExpression: parseInt(appearanceArray[7]!)
    };

    return appearanceProps;
}
export const stringifyAppearance = (goobert: Appearance) => {
  return `
      ${goobert.bodyType}_
      ${goobert.bodyColor}_
      ${goobert.legType}_
      ${goobert.legColor}_
      ${goobert.eyeType}_
      ${goobert.eyeExpression}_
      ${goobert.mouthType}_
      ${goobert.mouthExpression}
    `.replace(/\s+/g, '');
}


// ====== GOOBERT EMOTIONS ======
// EYE EMOTIONS:
// 0 > Neutral; 1 > Judgemental/Bored; 2 > Bored/Sad/Tired;
// 3 > Sad; 4 > Angry; 5 > Excited; 6 > Alarmed
enum eyeEmotions {
    neutral, judgemental, bored, sad, angry, excited, alarmed
}

// MOUTH EMOTIONS:
// 0 > Neutral; 1 > Slightly Open; 2 > Open;
// 3 > Sad; 4 > Angry; 5 > Happy
enum mouthEmotions {
    neutral, partOpen, fullOpen, sad, angry, happy
}