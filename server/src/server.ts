import express, { Express, NextFunction, Request, Response } from "express";
import http from "http";
import { WebSocket, WebSocketServer } from "ws";
import { createGoobert, createAccount, deleteGoobert, deleteGraveyard, getSaveState, getUser, postToGraveyard, updateGoobert, updateGoobertProperty, updateUser, createUser, getUserByUsername } from "./data/dataProvider";
import Database from "better-sqlite3";
import goobertTick from "./goobertTick";
import { removeSaveSlot } from "./data/manipulate";

const PORT = process.env.PORT || 3000;

const app: Express = express();
const server = http.createServer(app);
const wss = new WebSocketServer({server});
const db = new Database("./dist/gooberts.db");

app.use(express.json());

app.use((req: Request, res: Response, next: NextFunction) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, PUT, POST, DELETE");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");

    next();
})


// ===== GET Requests =====
app.get("/gooberts", async (request: Request, response: Response) =>{
    const pidString = request.query.pid;
    const pid = pidString as string;
    const slotString = request.query.slot;
    let slot: number = slotString as unknown as number;

    const data = await getSaveState({pid: pid, saveSlot: slot, data: {}});
    response.status(200).json(data);
});
app.get("/users", async (request: Request, response: Response) => {
    if(request.query.pid) {
        console.log("Getting " + request.query.pid);
        const pidString = request.query.pid;
        const pid = pidString as string;
    
        const data = await getUser(pid);
        response.status(200).json(data);
    } else if(request.query.username) {
        console.log("Getting " + request.query.username);
        const usernameString = request.query.username;
        const username = usernameString as string;
        const passwordString = request.query.password;
        const password = passwordString as string;
    
        const data = await getUserByUsername(username, password);
        response.status(200).json(data);
    } else {
        response.status(400).send("Bad request");
    }
});


// ===== POST and PUT Gooberts
app.post("/gooberts", async (request: Request, response: Response) =>{
    const req = await JSON.parse(request.body.body);
    console.log("Creating " + req.data.name + " in Save Slot " + req.saveSlot);
    const data = await createGoobert(req);

    response.status(201).json(data);
});
app.put("/gooberts", async (request: Request, response: Response) =>{
    const req = await JSON.parse(request.body.body);
    let data: any;
    if(req.data.goobertId != undefined) { // Update one stat
        console.log("[Slot " + req.saveSlot + "] Updating " + req.data.goobertId + " " + req.data.stat + " to " + req.data.value);
        data = await updateGoobertProperty(req);
    } else { // Update all stats
        console.log("Updating " + req.data.id + ".");
        data = await updateGoobert(req);
    }

    response.status(201).json(data);
});

// POST Goobert deaths to the graveyard
app.post("/graveyard", async (request: Request, response: Response) =>{
    const req = await JSON.parse(request.body.body);
    
    console.log("Killing " + req.data.id);
    postToGraveyard(req);
    const data = await deleteGoobert(req);
    
    response.status(201).json(data);
});

// ===== POST and PUT Users =====
app.post("/users", async (request: Request, response: Response) => {
    const req = await JSON.parse(request.body.body);
    let result;
    if(req.username && req.password) {
        result = await createAccount(req.pid, req.username, req.password);
        console.log("Created new user? ", result);
    } else {
        console.log("Creating User...");
        result = await createUser(req.pid);
    }
    if(result) {
        response.status(201).json({message: "User created successfully!"});
    } else {
        response.status(403).json({message: "Username already taken."});
    }
});
app.put("/users", async (request: Request, response: Response) => {
    const req = await JSON.parse(request.body.body);
    const data = await updateUser(req);

    if(data) {
        response.status(201).json(data);
    } else {
        response.status(403).json({message: "Username already taken."});
    }
});

// ===== DELETE Save Data =====
app.delete("/gooberts", async (request: Request, response: Response) =>{
    const pidString = request.query.pid;
    const pid = pidString as string;
    const slotString = request.query.slot;
    const slot = parseInt(slotString as string);
    const goobertId = request.query.goobertId;

    const data = deleteGoobert({pid: pid, saveSlot: slot, data: goobertId});

    response.status(201).json(data);
});
app.delete("/graveyard", async (request: Request, response: Response) =>{
    const pidString = request.query.pid;
    const pid = pidString as string;
    const slotString = request.query.slot;
    const slot = parseInt(slotString as string);

    const data = deleteGraveyard({pid: pid, saveSlot: slot});

    response.status(201).json(data);
});

/*=====DELETE SAVE SLOT=====*/

app.delete("/saves", (request: Request, response: Response) => {

    const pid = request.query.pid;
    const slot = Number(request.query.slot);

    // Validate the player ID
    if (typeof pid !== "string" || pid.trim() === "") {
        response.status(400).json({message: "Invalid player ID"});
        return;
    }

    // Validate the selected save slot
    if (!Number.isInteger(slot) || slot < 1 || slot > 3) {
        response.status(400).json({message: "Invalid save slot"});
        return;
    }

    try {
        // Delete the selected save slot
        const initialized = removeSaveSlot(pid, slot);

        console.log("Deleted Save Slot " + slot + " for " + pid);
        console.log("Updated save status: " + initialized);

        // Return the updated save status
        response.status(200).json({
            message: "Save slot deleted successfully",
            initialized: initialized
        });

    } catch (error) {
        console.error("Failed to delete save slot:", error);

        response.status(500).json({
            message: "Failed to delete save slot"
        });
    }
});


// ===== WebSocket Connections =====

wss.on("connection", (observer: WebSocket) => {
    console.log("User connected!");
    
    let pid = "pid" + new Date().getTime();
    
    observer.send(encodeMessage("connect", {pid: pid, community: community.map(user => user.goobert)}));    
    observer.on("message", (message: string) => {
        const data = JSON.parse(message);
        pid = data.data.pid; // Update pid if user already has one
        parseMessage(data.type, data.data, observer);
    });
    observer.on("close", () => {
        removeGoobertByPid(pid);
    });

    
});
const encodeMessage = (type: string, data: any) => {
    return JSON.stringify({type: type, data: data});
}
const sendMessage = (user: WebSocket, type: string, data: any) => {
    user.send(encodeMessage(type, data));
}

const parseMessage = (type: string, data: any, observer: WebSocket) => {
    switch (type) {
        case "update-goobert":
            updateCommunityGoobert({pid: data.pid, goobert: data.data});
        break;
        case "remove-goobert":
            removeCommunityGoobert({pid: data.pid, goobert: data.data});
        break;
        case "disconnect":
            console.log("Disconnecting...", data);
            removeCommunityGoobert({pid: data, goobert: data});
        case "chat":
            wss.clients.forEach((observer: WebSocket) => {
                observer.send(encodeMessage("chat", data));
                });    
        break;
        case "reset-pid":
            removeGoobertByPid(data.pid);
            let pid = "pid" + new Date().getTime();
            observer.on("close", () => {
                removeGoobertByPid(pid);
            });
        break;
        default:
            break;
    }
}

// ===== WebSocket Updates =====

export type DisplayGoobertData = {
    name: string;
    id: string;
    
    x: number;
    y: number;

    appearance: string;
    initAppearance: string;
    accessories: string;

    isDragged?: boolean;
    waitTime?: number;
    target?: {x: number, y: number} | null;
}
type CommunityUser = {
    goobert: DisplayGoobertData,
    pid: string,
}

const interval = setInterval(() => {
    for(let user of community) {
        // console.log(user.goobert);
        user.goobert = goobertTick(user.goobert);
    }
    wss.clients.forEach((client) => {
        client.send(encodeMessage("update-gooberts", community.map(user => user.goobert)));
    });
}, 1000 / 60);

export const community: CommunityUser[] = [];
const removeCommunityGoobert = ({pid, goobert}: CommunityUser) => {
    for(let i = community.length - 1; i >= 0; i--) {
        if(community[i].goobert.id == goobert.id || community[i].pid == pid) {
            community.splice(i, 1);
        }
    }
    wss.clients.forEach((client) => {
        client.send(encodeMessage("update-gooberts", community.map(user => user.goobert)));
    });
}
const removeGoobertByPid = (pid: string) => {
    console.log("Removing goobert");
    for(let i = community.length - 1; i >= 0; i--) {
        if(community[i].pid == pid) {
            community.splice(i, 1);
        }
    }
    wss.clients.forEach((client) => {
        client.send(encodeMessage("update-gooberts", community.map(user => user.goobert)));
    });
}

const updateCommunityGoobert = ({pid, goobert}: CommunityUser) => {
    let created = false;
    if(community.filter(user => user.goobert.id == goobert.id).length == 0) { // Goobert is not contained within community room
        community.push({pid: pid, goobert: {...goobert, initAppearance: goobert.appearance}});
        console.log("New goobert in the community room!");
        created = true;
    } else {
        for(let user of community) {
            if(user.goobert.id == goobert.id) {
                user.goobert = {...goobert, initAppearance: user.goobert.initAppearance};
            }
        }
    }
    wss.clients.forEach((client) => {
        if(created) {
            client.send(encodeMessage("create-goobert", goobert));
        } else {
            client.send(encodeMessage("update-goobert", goobert));
        }
    });
}

server.listen(PORT, () => {
    console.log(`HTTP & WS server running on http://localhost:${PORT}`);
});

function gracefulShutdown(signal: string) {
  console.log(`Received ${signal}. Shutting down gracefully...`);

  // 1. Stop accepting new HTTP connections
  server.close(() => {
    console.log('HTTP server closed.');

    // 2. Close the database once active requests finish
    try {
        clearInterval(interval);
        db.close();
        console.log('Database connection closed.');
        process.exit(0);
    } catch (err) {
        console.error('Error closing database:', err);
        process.exit(1);
    }
  });
}
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));