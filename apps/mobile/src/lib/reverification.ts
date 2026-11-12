import { isClerkAPIResponseError } from "@clerk/expo";

/**
 * Proving it is still the same person before a sensitive account change.
 *
 * Clerk lets a password or a username be changed for ten minutes after a
 * sign-in. After that it refuses the change with this code and waits to be
 * shown the password again. Its website components ask for it by themselves;
 * a native screen has to. Without this, a learner who signed in last week
 * could never change their password from the app: every try ended in
 * "Something went wrong".
 */
const REVERIFICATION_REQUIRED = "session_reverification_required";

type Verification = { status: string };

/** The part of Clerk's session this needs, so a test can stand in for it. */
export type ReverifiableSession = {
    startVerification: (params: { level: "first_factor" }) => Promise<Verification>;
    attemptFirstFactorVerification: (params: {
        strategy: "password";
        password: string;
    }) => Promise<Verification>;
};

/** Whether Clerk refused a change only because the sign-in is too old. */
export function needsReverification(error: unknown): boolean {
    return (
        isClerkAPIResponseError(error) &&
        (error.errors ?? []).some(({ code }) => code === REVERIFICATION_REQUIRED)
    );
}

/**
 * Shows Clerk the password again, after which the refused change can be sent
 * once more. A wrong password is thrown as Clerk's own error, so the screen
 * says "That password is not right" exactly as it does at sign-in.
 */
export async function reverifyWithPassword(
    session: ReverifiableSession,
    password: string,
): Promise<void> {
    const started = await session.startVerification({ level: "first_factor" });
    if (started.status === "complete") return;
    const attempt = await session.attemptFirstFactorVerification({
        strategy: "password",
        password,
    });
    // Two-step sign-in is not switched on for LINK accounts. If it ever is,
    // the app cannot finish the second step, and must not pretend it has.
    if (attempt.status !== "complete") throw new Error("Reverification needs another step");
}
