import { assetPath } from "../assetPath";
import { Howl } from "howler";
/*
 * Gooberts Audio
 * Uses Howler.js to play background music.
 */

// Main menu (index) music
export const indexMusic = new Howl({
    src: [assetPath("audio/music/goobie-themesong.mp3")],
    loop: true,
    volume: 0.5
});

// Background music for the Hub and its rooms.
export const hubMusic = new Howl({
    src: [assetPath("audio/music/slow-goobies-theme.mp3")],
    loop: true,
    volume: 0.4
});

/*=====MINIGAME MUSIC=====*/

// Background music played during arcade minigames.
export const minigameMusic = new Howl({
    src: [assetPath("audio/music/moodmode-game-music.mp3")],
    loop: true,
    volume: 0.2
});
// Background music to be played during the pipelined minigame
export const pipegameMusic = new Howl({
    src: [assetPath("audio/music/pipelined-theme.mp3")],
    loop: true,
    volume: 0.4
});

//-----------//
// Index SFX //
//-----------//

// Main menu (index) button sounds
export const indexHoverSound = new Howl({
    src: [assetPath("audio/sfx/button-hover.wav")],
    volume: 1.0
});

export const indexClickSound = new Howl({
    src: [assetPath("audio/sfx/button-click.wav")],
    volume: 1.0
});

//---------------//
// Hub Doors SFX //
//---------------//

// Door hover sound.
export const doorHoverSound = new Howl({
    src: [assetPath("audio/sfx/door-hover.mp3")],
    volume: 0.5
});

// Door click sound.
export const doorOpenSound = new Howl({
    src: [assetPath("audio/sfx/door-click.mp3")],
    volume: 1.0
});

//----------//
// Tree SFX //
//----------//

// Sound played when hovering over or clicking the Tree.
export const treeSound = new Howl({
    src: [assetPath("audio/sfx/tree-sound.mp3")],
    volume: 0.5
});

//-------------------//
// Dungeon Latch SFX //
//-------------------//

// Dungeon entrance hover.
export const dungeonHoverSound = new Howl({
    src: [assetPath("audio/sfx/dungeon-hatch-hover.mp3")],
    volume: 0.5
});

// Dungeon entrance click.
export const dungeonClickSound = new Howl({
    src: [assetPath("audio/sfx/dungeon-hatch-click.mp3")],
    volume: 0.3
});

// Ladder exit sound.
export const ladderClickSound = new Howl({
    src: [assetPath("audio/sfx/ladder.mp3")],
    volume: 0.8
});

//---------------------//
// Arcade Machines SFX //
//---------------------//

// Arcade machine hover.
export const arcadeHoverSound = new Howl({
    src: [assetPath("audio/sfx/arcade-machine-hover.mp3")],
    volume: 0.5
});

// Arcade machine click.
export const arcadeClickSound = new Howl({
    src: [assetPath("audio/sfx/arcade-machine-click.mp3")],
    volume: 0.7
});

//-----------------//
// Shared Game SFX //
//-----------------//

// Sound played when game over.
export const gameOverSound = new Howl({
    src: [assetPath("audio/sfx/game-over.mp3")],
    volume: 0.6
});

//--------------------//
// Flappy Goobert SFX //
//--------------------//

// Sound played when Flappy Goobert flaps.
export const flappyGoobertFlapSound = new Howl({
    src: [assetPath("audio/sfx/flappy-goobert-flap.mp3")],
    volume: 0.5
});

// Sound played when Flappy Goobert earns a point.
export const flappyGoobertPointSound = new Howl({
    src: [assetPath("audio/sfx/flappy-goobert-point.mp3")],
    volume: 0.5
});

//----------------//
// Frogoobert SFX //
//----------------//

// Sound played when Frogoobert jumps between tiles.
export const frogoobertJumpSound = new Howl({
    src: [assetPath("audio/sfx/frogoobert-jump.mp3")],
    volume: 0.3
});

//-----------//
// Snake SFX //
//-----------//

// Sound played when Snake eats an apple.
export const snakeEatingSound = new Howl({
    src: [assetPath("audio/sfx/snake-eating.mp3")],
    volume: 0.5
});

//---------------------//
// Goobert General SFX //
//---------------------//

// Sound played when clicking a Goobie.
export const goobertClickSound = new Howl({
    src: [assetPath("audio/sfx/goobert-click.mp3")],
    volume: 0.5
});

// Sound played when creating a Goobie.
export const goobertCreateSound = new Howl({
    src: [assetPath("audio/sfx/goobert-create.mp3")],
    volume: 0.5
});

//---------------------//
// Goobert Ghost SFX //
//---------------------//

//sound played when clicking a headstone
export const goobertSpookSound = new Howl({
    src: [assetPath("audio/sfx/goobert-spook.mp3")],
    volume: 0.5
})

export const goobertDeathRattle = new Howl({
    src: [assetPath("audio/sfx/goobert-death.mp3")],
    volume: 0.5
})
/*=====DUNGEON DASH MUSIC=====*/

export const dungeonDashMusic = new Howl({
    src: [assetPath("audio/music/dungeon-dash-theme.mp3")],
    loop: true,
    volume: 0.45
});

/*=====DUNGEON DASH JUMP=====*/

export const dungeonDashJumpSound = new Howl({
    src: [assetPath("audio/sfx/dungeon-dash-jump.wav")],
    volume: 0.55
});

/*=====SUMMONING BELL SOUND=====*/

export const bellRingSound = new Howl({
    src: [assetPath("audio/sfx/bell-click.mp3")],
    volume: 0.7
});

/*=====GRAVEYARD AUDIO=====*/

// Plays when the Graveyard trail arrow is hovered or clicked.
export const graveyardHoverSound = new Howl({
    src: [assetPath("audio/sfx/graveyard-hover.mp3")],
    volume: 0.65
});

// Replaces regular background music while the player is in the Graveyard.
export const graveyardWind = new Howl({
    src: [assetPath("audio/music/graveyard-wind.mp3")],
    loop: true,
    volume: 0.4
});

/*=====CLUB GOOBERT MUSIC=====*/

export const clubGoobertMusic = new Howl({
    src: [assetPath("audio/music/friday-night.mp3")],
    loop: true,
    volume: 0.2
});

/*=====GOOBERT SNORE=====*/

// Snoring sound played while a Goobert is sleeping.
export const goobertSnoreSound = new Howl({
    src: [assetPath("audio/sfx/goobert-snore.mp3")],
    loop: true,
    volume: 0.3
});

/*=====MUTANT CLICK=====*/

/*=====MUTANT CLICK=====*/

// Sound played when clicking a mutated Goobert.
export const mutantClickSound = new Howl({
    src: [assetPath("audio/sfx/mutant-click.ogg")],
    html5: true,
    volume: 0.7,
});

/*=========BEDROOM MUSIC========*/

//it's music that plays in the bedroom, like a goobert lullaby idk
export const goobertLullaby = new Howl({
    src: [assetPath("audio/music/goobert-lullaby.mp3")],
    loop: true,
    volume: 0.2
});

/*=========GOOBERTIQUE MUSIC================*/
export const shopMusic = new Howl({
    src: [assetPath("audio/music/goobertique.mp3")],
    loop: true,
    volume: 0.4
});

/*=========arcade MUSIC================*/
export const arcadeMusic = new Howl({
    src: [assetPath("audio/music/goobercade.mp3")],
    loop: true,
    volume: 0.4
});