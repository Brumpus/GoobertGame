import { assetPath } from "./assetPath";

import React from "react";

const SLEEP_MUTANT_ASSET = assetPath("images/goobert-parts/mutant-tired.webp");
const DIRTY_MUTANT_ASSET = assetPath("images/goobert-parts/mutant-dirty.webp");
const BORED_MUTANT_ASSET = assetPath("images/goobert-parts/mutant-bored.webp");
const HUNGRY_MUTANT_ASSET = assetPath("images/goobert-parts/mutant-hungry.webp");

export enum MutantType {SLEEPLESS, DIRTY, BORED, HUNGRY}

export function getMutantAsset(type: MutantType): string {
    switch (type) {
        case MutantType.SLEEPLESS:
            return SLEEP_MUTANT_ASSET;
        case MutantType.DIRTY:
            return DIRTY_MUTANT_ASSET;
        case MutantType.BORED:
            return BORED_MUTANT_ASSET;
        case MutantType.HUNGRY:
            return HUNGRY_MUTANT_ASSET;
        default:
            return 'images/backgrounds/AnnoyingTexture.webp';
    }
}

export type Mutant = {
    //goobert: Goobert,
    type: MutantType,
    goobertId?: string,
    room: string,
    x: string,
    y: string,
}
export function createMutant(x: string, y: string, room: string, type: MutantType, goobertId: string): Mutant {
    return ({
        x: x,
        y: y,
        room: room,
        type: type,
        goobertId: goobertId
    })
}


export default function Mutant({/*goobert,*/ type, x, y}: Mutant): React.JSX.Element {
   
    return (
        <div className="mutant-container" style={
            {    
                left: x,
                top: y
            }}
        >
            <img src={getMutantAsset(type)}/>
        </div>   
    );
}