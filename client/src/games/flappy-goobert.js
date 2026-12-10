import { 
    resetGame, keys, start, 
    gridSize, setWidth, setHeight, 
    setBody, width, height, body, 
    stopGame, setBodySize 
} from "./games-global.ts";
import { gameGoobert } from "../components/game-room.tsx";
import "./flappy-goobert.css";
import { setPlayAgain, gameOver } from "../components/flappy-goobert.tsx";
import { flappyGoobertFlapSound, flappyGoobertPointSound, gameOverSound } from "../components/audio.ts";

// Callback used to restore Cleanliness through React context.
let cleanlinessReward = null;

// Allow the React component to register its reward function.
export function setCleanlinessReward(callback) {
    cleanlinessReward = callback;
}

export function initFlappyGoobert() {
    stopGame();
    setBody(document.getElementById("main"));

    if (!body) return;

    if (window.innerWidth <= 640) {
        setWidth(12);
        setHeight(18);
    } else {
        setWidth(20);
        setHeight(15);
    }
    setBodySize();

    body.innerHTML = "";
    pipes = [];
    countdown = 0;
    score = 0;
    pipeSpeed = 10;

    bird.x = gridSize * 3;
    bird.y = Math.floor((height * gridSize) / 2);
    bird.velocity = 0;

    bird.div = createBirdDiv();
    bird.eyes = createEyeDiv();
    bird.div.appendChild(bird.eyes);
    updateScoreDisplay();

    start(30, flappyGameloop);
}

let pipeSpeed = 10;
let bird = {
    x: gridSize * 3,
    y: 10,
    velocity: 0,

    jumpPower: 30,
    maxFall: 100,
    fallSpeed: 3,
}
let countdown = 0; 
let pipes = [];
let score = 0;
class Pipe {
    constructor() {
        this.x = parseInt(body.style.width) + 20;
        this.gapSize = ((Math.random() * 80) + 300) * gridSize / 64;
        this.width = 1.5;
        this.firstPipeHeight = Math.random() * (body.offsetHeight - this.gapSize) * gridSize / 64;
        this.div = createPipeDivs(this);
        this.dead = false;
        this.counted = false;
    }

    move() {
        this.x -= pipeSpeed * gridSize / 64;
        if(this.x < -gridSize * this.width) {
            body.removeChild(this.div);
            this.dead = true;
        }
    }
}

function flappyGameloop() {
    renderFlappy(bird.div, bird.x, bird.y);
    bird.eyes.style.top = 
        Math.max(Math.min((bird.velocity) * (gridSize / 30), gridSize * 0.5), -(gridSize * 0.5)) 
        + "px";

    if (gameOver) return;

    handleKeyPress();
    moveBird();

    if (gameOver) return;

    if(countdown <= 0) {
        pipes.push(new Pipe());
        countdown = Math.floor(Math.random() * (65 - (pipeSpeed / 2))) + 55 - pipeSpeed; 
    }
    for(let i = 0; i < pipes.length; i++) {
        let pipe = pipes[i];
        pipe.move();
        if(pipe.dead) {
            pipes.splice(i, 1);
        } else {
            renderPipe(pipe);
            if (!pipe.counted && (pipe.x + pipe.width * gridSize) < bird.x) {
                pipe.counted = true;
                score += 1;
                pipeSpeed = Math.min(pipeSpeed + 0.5, 25);
                // Play a sound when Goobert earns a point.
                flappyGoobertPointSound.play();
                updateScoreDisplay();
            }
        }
    }
    countdown--;
}

function moveBird() {
    bird.y += bird.velocity * gridSize / 64;
    bird.velocity = Math.min(bird.velocity + bird.fallSpeed, bird.maxFall);

    checkPipeIntersection();

    if(bird.y > (height+1) * gridSize || bird.y + gridSize < -gridSize / 2) endFlappyRound();

}
function checkPipeIntersection() {
    function checkCircleBoxIntersection(circle, box) { 
        // This function was generated in part through use of Google Gemini
        // I could have written it myself but I am tired
        const closestX = Math.max(box.x, Math.min(circle.x, box.x + box.width));
        const closestY = Math.max(box.y, Math.min(circle.y, box.y + box.height));

        const distanceX = circle.x - closestX;
        const distanceY = circle.y - closestY;

        const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);

        return distanceSquared <= (circle.radius * circle.radius);
    }

    let circle = {
        x: bird.x + gridSize / 2,
        y: bird.y + gridSize / 2,
        radius: gridSize / 2 * 0.95 // Shrunk down a bit to feel more fair
    }


    for(let pipe of pipes) {
        if(
            (bird.x < pipe.x + pipe.width * gridSize && bird.x + gridSize > pipe.x)
            // Bird has met a pipe (either inside the water or inside the pipe)
        ) {
            let topPipe = {
                x: pipe.x,
                y: 0,
                width: pipe.width * gridSize,
                height: pipe.firstPipeHeight
            }
            let bottomPipe = {
                x: pipe.x,
                y: pipe.firstPipeHeight + pipe.gapSize,
                width: pipe.width * gridSize,
                height: Infinity
            }

            if(
                checkCircleBoxIntersection(circle, topPipe) ||
                checkCircleBoxIntersection(circle, bottomPipe)
            ) {
                // Intersecting with a pipe
                endFlappyRound();
            } else {
                // Restore Cleanliness when Goobert touches water.
                if (gameGoobert && cleanlinessReward) {
                    cleanlinessReward(0.1 + (pipeSpeed - 10) / 30);
                }
            }
        }
    }
}

function endFlappyRound() {
    // Prevent the death sound from playing multiple times.
    if (gameOver) return;

    // Play the death sound.
    gameOverSound.play();

    stopGame();

    for (let pipe of pipes) renderPipe(pipe);
    if (bird.div) renderFlappy(bird.div, bird.x, bird.y);

    if (setPlayAgain) {
        setPlayAgain(true);
    } else {
        resetGame();
    }
}

const assets = {
    size: 64,
    totalBodies: 7,
    totalEyes: 10,
    totalMouths: 11,
    mouthExpressions: 6
}
function createBirdDiv() {
    let cell = document.createElement("div");

    let width = gridSize * 1.25;
    let scale = width / assets.size;
    cell.style.backgroundSize = 
        scale * assets.size * assets.totalBodies + "px " + 
        scale * assets.size * assets.totalBodies + "px";
    const goobertBody = {
        type: gameGoobert ? gameGoobert.bodyType * width : 0,
        color: gameGoobert ? gameGoobert.bodyColor * width : 0
    }
    cell.style.backgroundPosition = `-${goobertBody.color}px -${goobertBody.type}px`;

    renderFlappy(cell, bird.x, bird.y);
    cell.id = "bird";
    cell.classList.add("bird");
    cell.style.width = width + "px";
    cell.style.height = width + "px";

    body.appendChild(cell);

    return cell;
}
function createEyeDiv() {
    let cell = document.createElement("div");

    console.log(gridSize);

    let width = gridSize * 1.25;
    let scale = width / assets.size;
    cell.style.backgroundSize = 
        scale * assets.size * assets.totalBodies + "px " + 
        scale * assets.size * assets.totalEyes + "px";
    const goobertEyes = {
        type: gameGoobert ? gameGoobert.eyeType * width : width * 2,
        expression: gameGoobert ? gameGoobert.eyeExpression * width : 0
    }
    cell.style.backgroundPosition = `-${goobertEyes.expression}px -${goobertEyes.type}px`

    if(gameGoobert) {
        // Goobert mouth
        const mouth = document.createElement("div");
        mouth.style.backgroundSize = 
            scale * assets.size * assets.mouthExpressions + "px " + 
            scale * assets.size * assets.totalMouths + "px";
        const goobertMouth = {
            type: gameGoobert.mouthType * width,
            expression: gameGoobert.mouthExpression * width
        }
        mouth.style.backgroundPosition = `-${goobertMouth.expression}px -${goobertMouth.type}px`;

        mouth.classList.add("mouth");
        mouth.style.width = width + "px";
        mouth.style.height = width + "px";
        cell.appendChild(mouth);
    }

    cell.classList.add("eyes");
    cell.style.left = gridSize * 0.4 + "px";
    cell.style.width = width + "px";
    cell.style.height = width + "px";

    body.appendChild(cell);

    return cell;
}



function createPipeDivs(pipe) {
    let div = document.createElement("div");
    div.classList.add("pipeGroup");
    
    div.appendChild(createTopPipe(pipe));
    div.appendChild(createWaterDiv(pipe));
    div.appendChild(createBottomPipe(pipe));

    body.appendChild(div);

    return div;
}
function createTopPipe(pipe) {
    let cell = document.createElement("div");
    cell.classList.add("pipe");
    cell.style.width = gridSize * pipe.width + "px";
    cell.style.height = pipe.firstPipeHeight + "px";
    cell.style.top = "0px";

    cell.style.backgroundSize = 
        gridSize + "px " + 
        gridSize + "px";
    cell.style.backgroundPosition = "0 0";    

    body.appendChild(cell);

    return cell;
}
function createBottomPipe(pipe) {
    let cell = document.createElement("div");
    cell.classList.add("pipe");
    cell.style.width = gridSize * pipe.width + "px";
    cell.style.top = pipe.firstPipeHeight + pipe.gapSize + "px";
    cell.style.height = body.offsetHeight - pipe.firstPipeHeight - pipe.gapSize + "px";

    cell.style.backgroundSize = 
        gridSize + "px " + 
        gridSize + "px";
    cell.style.backgroundPosition = "0 0";

    body.appendChild(cell);

    return cell;
}
function createWaterDiv(pipe) {
    let cell = document.createElement("div");
    cell.classList.add("water");
    cell.style.width = gridSize * pipe.width * 0.75 + "px";
    cell.style.height = pipe.gapSize + "px";
    cell.style.top = pipe.firstPipeHeight + "px";

    cell.style.backgroundSize = 
        gridSize + "px " + 
        gridSize + "px";
    cell.style.backgroundPosition = "0 0";
    cell.style.top

    body.appendChild(cell);

    return cell;
}
function renderPipe(pipe) {
    pipe.div.style.left = pipe.x + "px";
}

function updateScoreDisplay() {
    const scoreElement = document.getElementById("flappy-score");
    if (scoreElement) {
        scoreElement.textContent = "Score: " + score;
    }
}

function renderFlappy(div, x, y) {
    div.style.left = x  + "px";
    div.style.top = y + "px";
}
window.renderFlappy = () => renderFlappy(bird.div, bird.x, bird.y)

function handleKeyPress() {
    if(keys["w"] || keys[" "] || keys["arrowup"]) {
        jump();
        keys["w"] = keys[" "] = keys["arrowup"] = false;
    }
}
export function jump() {
    if (gameOver) return;

    if(bird.velocity > 0) {
        bird.velocity = -bird.jumpPower
    }

    // Play the flap sound when goobert jumps
    flappyGoobertFlapSound.play();
}