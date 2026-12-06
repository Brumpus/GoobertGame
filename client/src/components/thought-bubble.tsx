import { useEffect, useState } from "react";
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
    "WHY WAS I BORN..."
]

export function getRandomThought(): string {
    const randomIndex = Math.floor(Math.random() * randomThoughts.length);
    return randomThoughts[randomIndex] ?? "Head empty. No thoughts.";
}
 
interface ThoughtBubbleProps {
    thought: string;
}

export default function ThoughtBubble() {
    const [currentThought, setCurrentThought] = useState<string | null>(null);

    useEffect(() => {
        let showTimer: ReturnType<typeof setTimeout>;
        let hideTimer: ReturnType<typeof setTimeout>;

        const showThought = () => {
            setCurrentThought(getRandomThought());

            const displayThoughtTime = 3000 + Math.random() * 2000;

            hideTimer = setTimeout(() => {
                setCurrentThought(null);
                nextThought();
            }, displayThoughtTime);
        };

        const nextThought = () => {
            const waitTime = 10000 + Math.random() * 10000;

            showTimer = setTimeout(showThought, waitTime);
        };
        nextThought();

        return () => {
            clearTimeout(showTimer);
            clearTimeout(hideTimer);
        };
    }, [])

    if (currentThought === null) {
        return null;
    }

    return (
        <div className="thought-bubble">
            {currentThought}
        </div>
    );
}