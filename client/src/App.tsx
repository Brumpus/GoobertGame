"use strict";
import "./styles/ui.css";

import React, { useEffect, useState } from "react";
import { createRoot } from 'react-dom/client';

import GoobertElement, { type Goobert } from "./Goobert";

import UIGoobertCard from "./components/ui-script";

import { BrowserRouter, useNavigate, useLocation } from "react-router";
import { indexMusic, hubMusic, dungeonDashMusic, graveyardWind, clubGoobertMusic, minigameMusic, pipegameMusic, goobertLullaby, shopMusic, arcadeMusic } from "./components/audio";
import PageController from "./PageController";
import useGooberts, { GoobertProvider } from "./GoobertContext";
import { assetPath } from "./assetPath";
import useServer, { ServerProvider } from "./ServerContext";
import { getUserByPid } from "./saveLoadGoobert";

export type Room = {
	room: React.JSX.Element
}
export const rooms = {
	menu: "/",

	hub: "/hub",
	gameRoom: "/game-room",
	shop: "/shop",
	bedroom: "/bedroom",
	dungeon: "/dungeon",

	graveyard: "/graveyard",
	community: "/community-room",

	tree: "/tree",
	dressingRoom: "/dressing-room",


	snakeGame: "games/snake",
	flappyGoobert: "games/flappy-goobert",
	frogoobert: "/games/frogoobert",
	pipeGame: "/games/pipelined",
	feastFest: "/games/feast-fest",
	dungeonDash: "/games/dungeon-dash",

} as const;


type TopElementProps = {
	room: string,
	uiGoobert?: Goobert
}
const TopElement = (props: TopElementProps): React.JSX.Element => {
	let {gooberts, loadSlot, getGoobertById} = useGooberts();
	// Use the current pathname so query parameters do not affect room matching.
	const location = useLocation();
	const room = location.pathname;
	const [uiGoobert, setUiGoobert] = useState(props.uiGoobert);

	const { pid } = useServer();

	const handleUiCloseButton = () => {
		setUiGoobert(undefined);
	}

	// Load most recently loaded save slot on page reload
	useEffect(() => {
		let slot = localStorage.getItem("currentSlot");
		if(slot) {
			getUserByPid(pid).then((data) => {
				if(!data) return; // Pid not initialized
				const initialized = data?.initialized;
	
				if (initialized && initialized.charAt(parseInt(slot) - 1) == "0" && room != rooms.menu) load(rooms.menu); // Don't allow players onto non-initialized save slots
			});
			loadSlot(parseInt(slot));
		}

	}, [pid]);

	useEffect(() => {
		if(uiGoobert)
			setUiGoobert(getGoobertById(uiGoobert.id))	
	}, [gooberts])

	/*=====BACKGROUND MUSIC CONTROLLER=====*/

	// Keep background music synchronized with the current room.
	useEffect(() => {

		const playRoomMusic = () => {

			// Check whether the player is in the main menu.
			const isMenu = location.pathname === "/" || location.pathname === "";

			// Check whether the player is playing an arcade minigame.
			const isMinigame =
				location.pathname === rooms.frogoobert ||
				location.pathname === rooms.feastFest;

			// Select the appropriate music for the current room.
			const selectedMusic = isMenu
				? indexMusic
				: location.pathname === rooms.dungeonDash
					? dungeonDashMusic
					: location.pathname === rooms.graveyard
						? graveyardWind
						: location.pathname === rooms.community
							? clubGoobertMusic
							: isMinigame
								? minigameMusic
									: location.pathname === rooms.pipeGame
									? pipegameMusic
										:location.pathname === rooms.bedroom
										? goobertLullaby
											:location.pathname === rooms.shop || location.pathname === rooms.dressingRoom
											?shopMusic
												:location.pathname === rooms.gameRoom
												?arcadeMusic
													:hubMusic;

			// Stop all music except the selected track.
			[
				indexMusic,
				hubMusic,
				dungeonDashMusic,
				graveyardWind,
				clubGoobertMusic,
				minigameMusic,
				pipegameMusic,
				goobertLullaby,
				shopMusic,
				arcadeMusic
			].forEach(track => {
				if (track !== selectedMusic) {
					track.stop();
				}
			});

			// Prevent the same music from playing multiple times.
			if (!selectedMusic.playing()) {
				selectedMusic.play();
			}
		};

		// Start music after user interaction to satisfy browser autoplay rules.
		const handleInteraction = () => {
			playRoomMusic();
		};

		document.addEventListener("click", handleInteraction, { once: true });

		// If music has already started, switch tracks when navigating.
		if (
			indexMusic.playing() ||
			hubMusic.playing() ||
			dungeonDashMusic.playing() ||
			graveyardWind.playing() ||
			clubGoobertMusic.playing() ||
			minigameMusic.playing() ||
			pipegameMusic.playing()||
			goobertLullaby.playing()||
			shopMusic.playing()||
			arcadeMusic.playing()
		) {
			playRoomMusic();
		}

		return () => {
			document.removeEventListener("click", handleInteraction);
		};

	}, [location.pathname]);

	// Define the load function to load a room and re-render the page
	const navigate = useNavigate();
	load = (url: string) => {
		navigate(url);
        // React Router updates the room using location.pathname.
	}

	return (
		<>
			{/* Display the currently selected room (Hub, Bedroom, etc...) */}
			<PageController />

			{/* Removed Mutant array, New Goobert rendering handles Gooberts and Mutants */}
			<div id="gooberts">
				{
					// Filter gooberts to only display the ones on the current room
					gooberts.filter((goobert, i) => {
						return goobert.room === room && goobert.room != rooms.community 
						// Don't show local gooberts in the community room 
					}).map((goobert, i) => {
						// Create a goobert for each object stored in this room
						return (
							<GoobertElement
								key={goobert.id}
								{...goobert}
								isUi={false}
								onGoobertSelected={
									() => {
										setUiGoobert(goobert as unknown as Goobert);
									}
								}
							/>
						);
					})
				}
			</div>
			{
				// A goobert card will be rendered if a ui goobert exists and if it is in the current room
				uiGoobert && uiGoobert.room === room &&
				<UIGoobertCard goobert={uiGoobert} onUiClose={handleUiCloseButton} />
			}
		</>
	);
}

let topElement;
const root = createRoot(
	document.getElementById("content")!
);
function init() {
	topElement = React.createRef();
	root.render(
		<ServerProvider>
			<GoobertProvider>
				<BrowserRouter basename={assetPath("")}>
					<TopElement room={new URL(window.location.href).pathname} />
				</BrowserRouter>
			</GoobertProvider>
		</ServerProvider>
	);
}

init();


// Implemented by TopElement, loads a room defined within the rooms variable
type Load = ((component: string) => void);
export let load: Load;

// Make variables accessible to console
(window as any).rooms = rooms;