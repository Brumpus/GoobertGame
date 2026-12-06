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

        if (currentThought === null) {
            const timer = setTimeout(() => {
                setCurrentThought(getRandomThought());
            }, 10000 + Math.random() * 10000);

            return () => clearTimeout(timer);
        } else {
            const timer = setTimeout(() => {
                setCurrentThought(null);
            }, 3000 + Math.random() * 2000);

            return () => clearTimeout(timer);
        }
    }, [currentThought]);

    if (currentThought === null) {
        return null;
    }
    
    return (
        <div className="thought-bubble">
            {currentThought}
        </div>
    );
}