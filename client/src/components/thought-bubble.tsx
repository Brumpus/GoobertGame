import { useEffect, useState, useRef } from "react";
import "../styles/thought-bubbles.css";
import React from "react";

const randomThoughts: string[] = [
    "Do I have a brain?",
    "Am I the main character?",
    "What is my purpose?!",
    "Wonder what Vargus is up to",
    "Am I being watched?",
    "Did you guys hear that...",
    "The tree is judging me",
    "Hope a mutant doesn't catch me",
    "YOU CAN'T CATCH MEEEEEEE",
    "HO, HO, HO, MERRY CHRISTMAS",
    "I wish I had longer legs",
    "WHY WAS I BORN...",
    "Take 208!",
    "...Dad?",
    "God stays in heaven because he is afraid of us",
    "Vote me for president!",
    "He's just here for the money.",
    "A new goobert has entered the island.",
    "Can I haz cheeseburger",
    "My name Jeff",
    ": )"
]

const hungryThoughts: string[] = [
    "I could use some grub",
    "Anyone else's stomach grumbling?",
    "I could eat a horse",
    "ME HUNGRY",
    "FEED ME",
]

const sleepyThoughts: string[] = [
    "Zzzz...",
    "Ready for a nap!",
    "Anyone else tired?",
    "Guess I didn't sleep much last night"
]

const boredThoughts: string[] = [
    "I need a hobby",
    "I'M BORED!!!!",
    "Entertain me, human",
    "I need some friends to hang with!"
]

const dirtyThoughts: string[] = [
    "I am disgusting",
    "CLEAN ME!!!",
    "What's that smell...",
    "Why is everyone avoiding me?",
    "Do I reek?",
    "I fart in your general direction"
]

interface ThoughtBubbleProps {
    fullness: number,
    awakeness: number,
    entertainment: number,
    cleanliness: number,
    sleeping: number
}

/* ===== RANDOM THOUGHT =====*/
export function getRandomThought(): string {
    const randomIndex = Math.floor(Math.random() * randomThoughts.length);
    return randomThoughts[randomIndex] ?? "Head empty. No thoughts.";
}

/* ===== THOUGHTS BASED ON STATS =====*/
export function getStatThought(stats: ThoughtBubbleProps): string {
    const lowStatThoughts: string[][] = [];

    if (stats.fullness <= 30) {
        lowStatThoughts.push(hungryThoughts);
    }

    if (stats.awakeness <= 30) {
        lowStatThoughts.push(sleepyThoughts);
    }

    if (stats.entertainment <= 30) {
        lowStatThoughts.push(boredThoughts);
    }

    if (stats.cleanliness <= 30) {
        lowStatThoughts.push(dirtyThoughts);
    }

    // Choose random thought if stats are not low
    if (lowStatThoughts.length === 0) {
        return getRandomThought();
    }

    // Picks random stat category
    const pickRandomStat = Math.floor(Math.random() * lowStatThoughts.length);

    const chosenThought = stats.sleeping ? "Zzz" : lowStatThoughts[pickRandomStat] ?? [];

    // Randomly chooses thought from stat array
    const randomStatIndex = Math.floor(Math.random() * chosenThought.length);

    return chosenThought[randomStatIndex] ?? getRandomThought();

}

export default function ThoughtBubble({ fullness, awakeness, entertainment, cleanliness, sleeping}: ThoughtBubbleProps) {
    const [currentThought, setCurrentThought] = useState<string | null>(null);

    const statsRef = useRef({
        fullness,
        awakeness,
        entertainment,
        cleanliness,
        sleeping
    });

    statsRef.current = {
        fullness,
        awakeness,
        entertainment,
        cleanliness,
        sleeping
    }

    useEffect(() => {

        if (currentThought === null) {
            const timer = setTimeout(() => {
                setCurrentThought(getStatThought(statsRef.current));
            }, 10000 + Math.random() * 10000);

            return () => clearTimeout(timer);
        } else {
            const timer = setTimeout(() => {
                setCurrentThought(null);
            }, 3000 + Math.random() * 2000);

            return () => clearTimeout(timer);
        }
    }, [currentThought, fullness, awakeness, entertainment, cleanliness]);

    if (currentThought === null) {
        return null;
    }

    return (
        <div className="thought-bubble">
            {currentThought}
        </div>
    );
}