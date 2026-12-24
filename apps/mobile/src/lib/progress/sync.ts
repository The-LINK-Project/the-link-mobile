/**
 * Copies finished lessons to the server and back.
 *
 * The phone is where learning is recorded, and it works with no connection at
 * all. The server copy exists for a learner who loses their phone, signs in on
 * another, or also learns on the website, which keeps its progress in the same
 * copy: none of them should find a finished lesson marked new. So this runs in
 * the background, never blocks a screen, and says nothing when it fails. The
 * next finished lesson, or the next time the app is opened, tries again.
 */

import { useEffect } from "react";
import { AppState } from "react-native";

import { api } from "@/lib/api";

import { readProgress } from "./model";
import {
    acceptSavedProgress,
    getProgressData,
    mergeRemoteProgress,
    progressOwner,
    setProgressListener,
} from "./store";

let inFlight: Promise<void> | null = null;
let again = false;

async function syncOnce(): Promise<void> {
    // A shared phone can change hands mid-sync: one learner signs out and the
    // next signs in while the server is still answering. What it sent belongs
    // to whoever was signed in when it was asked, and must not be folded into
    // the next person's progress, nor saved to their account.
    const owner = progressOwner();
    const remote = readProgress((await api.progress()).progress);
    if (progressOwner() !== owner) return;
    const phoneKnowsMore = mergeRemoteProgress(remote);
    if (!phoneKnowsMore) return;
    const sent = getProgressData().progress;
    const saved = await api.saveProgress(sent);
    if (progressOwner() !== owner) return;
    acceptSavedProgress(sent, readProgress(saved.progress));
}

/** Safe to call at any time: calls made during a sync are folded into one more. */
export function syncProgress(): Promise<void> {
    if (inFlight) {
        again = true;
        return inFlight;
    }
    inFlight = syncOnce()
        .catch(() => undefined)
        .finally(() => {
            inFlight = null;
            if (again) {
                again = false;
                void syncProgress();
            }
        });
    return inFlight;
}

/**
 * Syncs at sign-in, after every finished lesson or talk, and when the learner
 * comes back to the app: one left open in the background all day would otherwise
 * not show the lesson done on a laptop in the meantime.
 */
export function useProgressSync(userId: string | null | undefined) {
    useEffect(() => {
        if (!userId) return;
        setProgressListener(() => void syncProgress());
        // Only a return from the background counts. iOS also reports "active"
        // after a permission question or a glance at the notifications.
        let away = AppState.currentState === "background";
        const appState = AppState.addEventListener("change", (next) => {
            if (next === "background") away = true;
            else if (next === "active" && away) {
                away = false;
                void syncProgress();
            }
        });
        void syncProgress();
        return () => {
            setProgressListener(null);
            appState.remove();
        };
    }, [userId]);
}
