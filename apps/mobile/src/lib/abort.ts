/** What fetch throws for a cancelled request, for a cancellation of our own. */
export function abortError(): Error {
    const error = new Error("The operation was aborted");
    error.name = "AbortError";
    return error;
}

export function isAbortError(error: unknown): boolean {
    return (error as { name?: string } | null)?.name === "AbortError";
}

/** Waits for `promise`, or rejects with an AbortError the moment `signal` fires. */
export function untilAborted<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
    if (!signal) return promise;
    if (signal.aborted) return Promise.reject(abortError());
    return new Promise<T>((resolve, reject) => {
        const onAbort = () => reject(abortError());
        signal.addEventListener("abort", onAbort, { once: true });
        promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
    });
}
