import type { Goobert } from "./Goobert";
import { rooms } from "./App";

// Time required for a full stat to drain from 100 to 0.
// Keeping this as a constatn makes it easy to change the depletion rate later if needed.
export const STAT_DRAIN_DAYS = 7;

// It converts days into milliseconds because Date.now() measures time in ms.
export const STAT_DRAIN_MS =
    STAT_DRAIN_DAYS * 24 * 60 * 60 * 1000;

// Calculate how many stat points are lost over elapsed time.
export function calculateStatDrain(elapsedMs: number): number {

    // Divided the elapsed time by the total drain time and then multiply by 100 to calculate the loss.\
    // The Math.min and Math.max keep it between 0 and 100.
    return Math.min(
        100,
        Math.max(0, (elapsedMs / STAT_DRAIN_MS) * 100)
    );
}

// This creates a unique storage key for each of the player and save slott.
function getStorageKey(pid: string, saveSlot: number): string {
    return `lastActive_${pid}_${saveSlot}`;
}

// Save the player's current activity time.
// The localStorage keeps the information after the palyer closes and or refreshes broswer.
export function saveLastActive(pid: string, saveSlot: number): void {
    localStorage.setItem(
        getStorageKey(pid, saveSlot),
        Date.now().toString()
    );
}

// Calscultates how long the player has been away from game.
export function getElapsedTime(pid: string, saveSlot: number): number {
    const lastActive = localStorage.getItem(
        getStorageKey(pid, saveSlot)
    );

    if (!lastActive) {
        return 0;
    }

    const timestamp = Number(lastActive);

    if (!Number.isFinite(timestamp)) {
        return 0;
    }

    return Math.max(0, Date.now() - timestamp);
}

// Decrease Goobert stats based on time spent offline.
export function applyOfflineProgress(
    goobert: Goobert,
    elapsedMs: number
): Goobert {

    // Protect mutants and community room Gooberts.
    if (goobert.isMutant || goobert.room === rooms.community || elapsedMs <= 0) {
        return goobert;
    }

    // Calculat3es how many points each stat should lose.
    const drain = calculateStatDrain(elapsedMs);

    // Prevents offline depletion from causing mutationss.
    return {
        ...goobert,
        fullness: Math.min(goobert.fullness, Math.max(1, goobert.fullness - drain)),
        awakeness: Math.min(goobert.awakeness, Math.max(1, goobert.awakeness - drain)),
        cleanliness: Math.min(goobert.cleanliness, Math.max(1, goobert.cleanliness - drain)),
        entertainment: Math.min(goobert.entertainment, Math.max(1, goobert.entertainment - drain))
    };
}