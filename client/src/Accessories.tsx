'use strict';

import React from "react";

const TRANSPARENT = "images/goobert-parts/Transparent-BG.webp";



export type AccessoryProps = {    
    hatType: number;
    hatStyle: number;
    maskType: number;
    maskStyle: number;
    extraType: number;
    extraStyle: number;
}


function AccessoriesFront(props: AccessoryProps): React.JSX.Element {

    return (
    
        <div
            className="accessory-front-container"
            style={{
                position: "relative",
                // left: `${props.x}px`,
                // top: `${props.y}px`
            }}
        >
            {/* Masks */}
            <img
                src={TRANSPARENT}
                style={{
                    backgroundImage: `url(./images/accessories/masks.webp)`,
                    position: "absolute",
                    height: "96px",
                    width: "128px",
                    left: `${- 32}px`,
                    top: `${-32}px`,
                    backgroundPositionX: `${props.maskStyle * -128}px`,
                    backgroundPositionY: `${props.maskType * -96}px`,
                    gridRow: 0,
                    gridColumn: 0
                }}
            />

            {/* Hats */}
            <img
                src={TRANSPARENT}
                style={{
                    backgroundImage: `url(./images/accessories/hats-front.webp)`,
                    position: "absolute",
                    height: "96px",
                    width: "128px",
                    left: `${- 32}px`,
                    top: `${-32}px`,
                    backgroundPositionX: `${props.hatStyle * -128}px`,
                    backgroundPositionY: `${props.hatType * -96}px`
                }}
            />

            {/* Extra */}
            <img
                src={TRANSPARENT}
                style={{
                    backgroundImage: `url(./images/accessories/extra-front.webp)`,
                    position: "absolute",
                    height: "96px",
                    width: "128px",
                    left: `${- 32}px`,
                    top: `${-32}px`,
                    backgroundPositionX: `${props.extraStyle * -128}px`,
                    backgroundPositionY: `${props.extraType * -96}px`
                }}
            />


        </div>
    )
}


function AccessoriesBack(props: AccessoryProps) : React.JSX.Element {

    return (

        <div
            className="accessory-back-container"
            style={{
                position: "relative",
                // left: `${props.x}px`,
                // top: `${props.y}px`
            }}
        >
            {/* Extra */}
            <img
                src={TRANSPARENT}
                style={{
                    backgroundImage: `url(./images/accessories/extra-back.webp)`,
                    position: "absolute",
                    height: "96px",
                    width: "128px",
                    left: `${ - 32}px`,
                    top: `${ -32}px`,
                    backgroundPositionX: `${props.extraStyle * -128}px`,
                    backgroundPositionY: `${props.extraType * -96}px`
                }}
            />

            {/* HATS */}
            <img
                src={TRANSPARENT}
                style={{
                    backgroundImage: `url(./images/accessories/hats-back.webp)`,
                    position: "absolute",
                    height: "96px",
                    width: "128px",
                    left: `${ - 32}px`,
                    top: `${ -32}px`,
                    backgroundPositionX: `${props.hatStyle * -128}px`,
                    backgroundPositionY: `${props.hatType * -96}px`
                }}
            />
            
        </div>
    )
}



export {AccessoriesFront, AccessoriesBack};
