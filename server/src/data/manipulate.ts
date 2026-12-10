import Database from "better-sqlite3";
import { CorpseData, GoobertData, UserData } from "./initialize";

export const db = new Database("./dist/gooberts.db");

// POST
const goobertInsert = db.prepare(`
    INSERT OR IGNORE INTO gooberts (
        user_slot, id, name, room,

        mutant_type, 
        fullness, entertainment, awakeness, cleanliness,

        appearance, accessories
    ) VALUES (
        ?, ?, ?, ?, 
        
        ?, 
        ?, ?, ?, ?, 

        ?, ?
    )
`);
export const post = (user_slot: string, goobert: GoobertData) => {
    goobert.name, goobert.room,
        goobertInsert.run(
            user_slot, goobert.id, goobert.name, goobert.room,

            goobert.mutantType,
            goobert.fullness, goobert.entertainment, goobert.awakeness, goobert.cleanliness,

            goobert.appearance, goobert.accessories
        );
}
const graveyardInsert = db.prepare(`
    INSERT OR IGNORE INTO graveyard (
        user_slot, id, name,

        appearance
    ) VALUES (
        ?, ?, ?,

        ?
    )
`);
export const postDeath = (user_slot: string, goobert: CorpseData) => {
    graveyardInsert.run(user_slot, goobert.id, goobert.name, goobert.appearance);
}
const accountInsert = db.prepare(`
    INSERT OR IGNORE INTO users (
        pid,
        initialized,
        username,
        password
    ) VALUES (
        ?, ?, ?, ?
    )
`);
export const postAccount = (user: UserData) => {
    if (selectUsername.all(user.username).length > 0) {
        return false;
    }
    accountInsert.run(user.pid, user.initialized, user.username, user.password);
    return true;
}
const userInsert = db.prepare(`
    INSERT OR IGNORE INTO users (
        pid,
        initialized
    ) VALUES (
        ?, ?
    )
`);
export const postUser = (user: any) => {
    userInsert.run(user.pid, user.initialized);
    return true;
}

// GET
const selectAll = db.prepare(`
    SELECT 
        uid, user_slot, id, name, room,

        mutant_type, 
        fullness, entertainment, awakeness, cleanliness,

        appearance, accessories,

        sleeping
    FROM gooberts
    WHERE user_slot = ?
`);
export const get = (user_slot: string) => {
    let data = selectAll.all(user_slot);
    return data;
}
const selectGraveyard = db.prepare(`
    SELECT 
        uid, user_slot, id, name,

        appearance
    FROM graveyard
    WHERE user_slot = ?
`);
export const getGraveyard = (user_slot: string) => {
    let data = selectGraveyard.all(user_slot);
    return data;
}
const selectUser = db.prepare(`
    SELECT 
        pid, initialized, username, profile
    FROM users
    WHERE pid = ?
`);
const selectUsername = db.prepare(`
    SELECT 
        username
    FROM users
    WHERE username = ?
`);
const selectAccount = db.prepare(`
    SELECT 
        pid, initialized, username, profile
    FROM users
    WHERE username = ? AND password = ?
`);
export const getUser = (pid: string) => {
    let data = selectUser.all(pid);
    return data;
}
export const getAccount = (username: string, password: string) => {
    let data = selectAccount.all(username, password);
    return data;
}


// PUT
export const validProperties = [
    "room",
    "is_mutant",
    "mutant_type",
    "sleeping",
    "fullness",
    "entertainment",
    "awakeness",
    "cleanliness",
    "appearance",
    "accessories"
];
export const put = (user_slot: string, id: string, property: string, value: number | string) => {
    if (!validProperties.includes(property)) return;
    const updateOne = db.prepare(`
        UPDATE gooberts
        SET ${property} = ?
        WHERE user_slot = ? AND id = ?
    `);
    return updateOne.run(value, user_slot, id);
};
export const initializeUser = (pid: string, initialized: string) => {
    const updateOne = db.prepare(`
        UPDATE users
        SET initialized = ?
        WHERE pid = ?
    `);
    return updateOne.run(initialized, pid);
};
export const putAccount = (pid: string, username: string, password: string) => {
    if (selectUsername.all(username).length > 0) {
        return false;
    }
    const updateOne = db.prepare(`
        UPDATE users
        SET username = ?, password = ?
        WHERE pid = ?
    `);
    return updateOne.run(username, password, pid);
};
export const putProfile = (pid: string, profile: string) => {
    const updateOne = db.prepare(`
        UPDATE users
        SET profile = ?
        WHERE pid = ?
    `);
    return updateOne.run(profile, pid);
}

// DELETE
const deleteOne = db.prepare(`
    DELETE FROM gooberts WHERE user_slot = ? AND id = ?
`);
const deleteGraveyard = db.prepare(`
    DELETE FROM graveyard WHERE user_slot = ?
`);

export const remove = (user_slot: string, id: string) => {
    deleteOne.run(user_slot, id);
}
export const removeGraveyard = (user_slot: string) => {
    deleteGraveyard.run(user_slot);
}

/*=====DELETE SAVE SLOT=====*/

export const removeSaveSlot = db.transaction(
    (pid: string, saveSlot: number) => {

        // Validate the selected save slot
        if (!Number.isInteger(saveSlot) || saveSlot < 1 || saveSlot > 3) {
            throw new Error("Invalid save slot");
        }

        // Retrieve the player
        const user = getUser(pid)[0] as UserData | undefined;

        if (!user) {
            throw new Error("User not found");
        }

        // Verify that the selected save slot is occupied
        if (user.initialized.charAt(saveSlot - 1) !== "1") {
            throw new Error("Save slot is empty");
        }

        const user_slot = pid + "_slot" + saveSlot;

        // Delete living Gooberts from the selected save
        db.prepare(`
            DELETE FROM gooberts
            WHERE user_slot = ?
        `).run(user_slot);

        // Delete deceased Gooberts from the selected save
        removeGraveyard(user_slot);

        // Mark the selected save slot as empty
        const slots = user.initialized.split("");
        slots[saveSlot - 1] = "0";

        // Update the user's save status
        initializeUser(pid, slots.join(""));

        // Return the updated save status
        return slots.join("");
    }
);