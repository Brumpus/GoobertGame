import React, { useEffect } from "react";
import { createContext, useContext, useState } from "react";
import type { Goobert, DisplayGoobert } from "./Goobert";
import { createUser, type DisplayGoobertData, getUserByPid, parseAccessories, parseAppearance, saveGoobertToDatabase, stringifyAccessories, stringifyAppearance } from "./saveLoadGoobert";
import type { Message } from "./components/community-room";

type ServerContextType = {
    pid: string;
    username: string;
    communityGooberts: DisplayGoobert[];
    messages: Message[];

    saveGoobert: (goobert: Goobert) => void;
    sendMessage: (type: string, data: any) => void;
    updateUser: (pid: string, username: string, initialized: string) => void;
}
const ServerContext = createContext< ServerContextType | null>(null);


export function ServerProvider({ children }: any) {
    const [pid, setPid] = useState("");
    const [ws, setWs] = useState<WebSocket>();
    const [initialized, setInitialized] = useState(false);
    const [username, setUsername] = useState("");
    const [communityGooberts, setCommunityGooberts] = useState<DisplayGoobert[]>([]);

    (window as any).communityGooberts = communityGooberts;

    // 1. Initialize the connection
    if(!initialized) {
        setWs(new WebSocket('http://localhost:3000'));
        if(!username && localStorage.getItem("username")) {
            setUsername(localStorage.getItem("username")!);
        }
        setInitialized(true);
    }

    useEffect(() => {
        if(localStorage.getItem("pid")) setPid(localStorage.getItem("pid")!);
    }, []);

    const [messages, setMessages] = useState<Message[]>([
            {
            user: 'Server',
            text: 'Welcome to Club Goobert! Please chat respectfully',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit'}),
            },
        ]);
    

    useEffect(() => {

        if(!ws) return;

        // 2. Set up event listeners
        ws.onopen = () => {
            console.log('Connected to server');
        };

        ws.onclose = () => {
            sendMessage("disconnect", null);
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        // 3. Cleanup: Close connection when component unmounts
        return () => {
            ws.close();
        };
    }, [ws]);

    useEffect(() => {
        if(!ws) return;
        ws.onmessage = async (message) => {
            const data = JSON.parse(message.data);
            switch (data.type) {
                case "connect":
                    if(localStorage.getItem("pid") == undefined) {
                        console.log(data.content, data.data.pid);
                        setPid(data.data.pid);
                        localStorage.setItem("pid", data.data.pid);
                        createUser(data.data.pid);
                    } else {
                        const pid = localStorage.getItem("pid") as string;
                        setPid(pid);
                        if(!await getUserByPid(pid)) {
                            createUser(pid);
                        }
                    }

                    setCommunityGooberts(data.data.community.map((goobertData: DisplayGoobertData) => {
                        return parseDisplayGoobert(goobertData);
                    }));
                break;
                case "create-goobert":
                    setCommunityGooberts(prev => {
                        return [...prev, parseDisplayGoobert(data.data)];
                    });
                break;
                case "update-goobert":
                    if(communityGooberts.filter(goobert => goobert.id == data.data.id).length == 0) return;
                    setCommunityGooberts(communityGooberts.map(goobert => {
                        if(goobert.id != data.data.id) return goobert;

                        return parseDisplayGoobert(data.data);
                    }));
                break;
                case "update-gooberts":
                    sendMessage("ping", pid);
                    setCommunityGooberts(data.data.map((goobert: DisplayGoobertData) => {
                        return parseDisplayGoobert(goobert);
                    }));
                break;
                case "chat":
                    setMessages((prev) => [...prev, data.data.data]);
                break;
                default:
                    break;
            }
        };
    }, [communityGooberts]);



    const sendMessage = (type: string, data: any) => {
        if (ws && initialized) {
            ws.send(JSON.stringify({type: type, data: {pid: pid, data: data}}));
        }
    };

    const saveGoobert = (goobert: Goobert) => {
        const saveSlot = localStorage.getItem("currentSlot");
        if(!saveSlot) return;
        saveGoobertToDatabase(pid, parseInt(saveSlot), goobert)
    }

    const updateUser = (pid: string, username: string, initialized: string) => {
        if(pid == "") {
            // reset pid
            // sendMessage("reset-pid", {});
        } else {
            if(pid) {
                setPid(pid);
                localStorage.setItem("pid", pid);
            }
    
            setUsername(username);
            localStorage.setItem("username", username);
    
            localStorage.setItem("initialized", initialized);
        }
        
    }

    return (
        <ServerContext.Provider value={{
            pid,
            username,

            saveGoobert,
            sendMessage,
            updateUser,
            communityGooberts,
            messages
        }} >
            {children}
        </ServerContext.Provider>
    );
}

export default function useServer() {
  const context = useContext(ServerContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}


export function encodeDisplayGoobert(goobert: Goobert | DisplayGoobert) {
    const data: DisplayGoobertData = {
        name: goobert.name,
        id: goobert.id,
        x: goobert.x / window.innerWidth,
        y: goobert.y / window.innerHeight,
        appearance: stringifyAppearance(goobert as Goobert),
        accessories: stringifyAccessories(goobert as Goobert),
        isDragged: goobert.isDragged
    }
    return data;
}
export function parseDisplayGoobert(goobert: DisplayGoobertData) {
    const appearance = parseAppearance(goobert.appearance);
    const accessories = parseAccessories(goobert.accessories);
    // console.log(accessories, goobert.accessories);
    delete (goobert as any).appearance;
    delete (goobert as any).initAppearance;
    delete (goobert as any).accessories;

    goobert.x = goobert.x * window.innerWidth;
    goobert.y = goobert.y * window.innerHeight;

    
    const newGoobert = {
        ...goobert,
        ...appearance,
        accessories: accessories,
        isDragged: false
    }
    return newGoobert as DisplayGoobert;
}