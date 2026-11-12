/**
 * Changing a password or a username long after signing in.
 *
 * Clerk allows both for ten minutes after a sign-in. After that it refuses the
 * change until it is shown the password again, and a native screen has to do
 * the showing. Before this was handled, a learner who signed in last week met
 * "Something went wrong" on every try, for as long as they stayed signed in.
 */

import { act, render, screen, userEvent } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";

import ChangePasswordScreen from "@/app/(app)/change-password";
import EditProfileScreen from "@/app/(app)/edit-profile";
import i18n, { setLocale } from "@/lib/i18n";

class MockClerkError extends Error {
    readonly errors: { code: string }[];
    constructor(
        code: string,
        readonly status = 403,
    ) {
        super(code);
        this.errors = [{ code }];
    }
}

const mockBack = jest.fn();
jest.mock("expo-router", () => ({
    useRouter: () => ({ back: mockBack }),
    Stack: { Screen: () => null },
}));
jest.mock("@tanstack/react-query", () => ({
    useQueryClient: () => ({ invalidateQueries: jest.fn() }),
}));
jest.mock("@/lib/clerkSettings", () => ({
    USERNAME_PATTERN: /^[a-zA-Z0-9_-]{4,64}$/,
    useProfileAttributes: () => ({
        username: { enabled: true, required: true },
        firstName: { enabled: true, required: true },
        lastName: { enabled: true, required: true },
    }),
}));

const mockClerk = {
    user: {
        username: "rahim_k",
        firstName: "Rahim",
        lastName: "Khan",
        passwordEnabled: true,
        update: jest.fn(),
        updatePassword: jest.fn(),
    },
    session: {
        startVerification: jest.fn(),
        attemptFirstFactorVerification: jest.fn(),
    },
};
jest.mock("@clerk/expo", () => ({
    useUser: () => ({ user: mockClerk.user }),
    useSession: () => ({ session: mockClerk.session }),
    isClerkAPIResponseError: (error: unknown) => error instanceof MockClerkError,
}));

const account = (key: string) => i18n.t(`mobile.account.${key}`, { locale: "en" });
const auth = (key: string) => i18n.t(`mobile.auth.${key}`, { locale: "en" });
const tooOld = () => new MockClerkError("session_reverification_required");

let announce: jest.SpyInstance;
beforeEach(async () => {
    await act(() => setLocale("en"));
    announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation();
    mockBack.mockReset();
    mockClerk.user.passwordEnabled = true;
    mockClerk.user.update.mockReset().mockResolvedValue(undefined);
    mockClerk.user.updatePassword.mockReset().mockResolvedValue(undefined);
    mockClerk.session.startVerification.mockReset().mockResolvedValue({
        status: "needs_first_factor",
    });
    mockClerk.session.attemptFirstFactorVerification.mockReset().mockResolvedValue({
        status: "complete",
    });
});
afterEach(() => announce.mockRestore());

describe("changing the password", () => {
    async function fillAndSave() {
        const user = userEvent.setup();
        render(<ChangePasswordScreen />);
        await user.type(screen.getByLabelText(account("currentPassword")), "old-pass1");
        await user.type(screen.getByLabelText(account("newPassword")), "new-pass2");
        await user.press(screen.getByRole("button", { name: account("save") }));
    }

    it("goes straight through soon after signing in", async () => {
        await fillAndSave();
        expect(mockClerk.user.updatePassword).toHaveBeenCalledTimes(1);
        expect(mockClerk.session.startVerification).not.toHaveBeenCalled();
        expect(mockBack).toHaveBeenCalled();
    });

    it("shows Clerk the password it was just given when the sign-in is too old", async () => {
        mockClerk.user.updatePassword.mockRejectedValueOnce(tooOld());
        await fillAndSave();
        expect(mockClerk.session.startVerification).toHaveBeenCalledWith({
            level: "first_factor",
        });
        expect(mockClerk.session.attemptFirstFactorVerification).toHaveBeenCalledWith({
            strategy: "password",
            password: "old-pass1",
        });
        // The change refused the first time is sent again, and now goes in.
        expect(mockClerk.user.updatePassword).toHaveBeenCalledTimes(2);
        expect(mockClerk.user.updatePassword).toHaveBeenLastCalledWith({
            currentPassword: "old-pass1",
            newPassword: "new-pass2",
            signOutOfOtherSessions: false,
        });
        expect(screen.queryByText(account("genericError"))).toBeNull();
        expect(mockBack).toHaveBeenCalled();
    });

    it("says the current password is wrong, and changes nothing", async () => {
        mockClerk.user.updatePassword.mockRejectedValueOnce(tooOld());
        mockClerk.session.attemptFirstFactorVerification.mockRejectedValueOnce(
            new MockClerkError("form_password_incorrect", 422),
        );
        await fillAndSave();
        expect(screen.getByText(auth("errorPasswordIncorrect"))).toBeTruthy();
        expect(mockClerk.user.updatePassword).toHaveBeenCalledTimes(1);
        expect(mockBack).not.toHaveBeenCalled();
    });

    it("does not call a second step it cannot do finished", async () => {
        mockClerk.user.updatePassword.mockRejectedValueOnce(tooOld());
        mockClerk.session.attemptFirstFactorVerification.mockResolvedValueOnce({
            status: "needs_second_factor",
        });
        await fillAndSave();
        expect(screen.getByText(account("genericError"))).toBeTruthy();
        expect(mockClerk.user.updatePassword).toHaveBeenCalledTimes(1);
    });
});

describe("editing the profile", () => {
    async function open() {
        const user = userEvent.setup();
        render(<EditProfileScreen />);
        return user;
    }
    const save = (user: ReturnType<typeof userEvent.setup>) =>
        user.press(screen.getByRole("button", { name: account("save") }));

    it("does not send back a username that was not changed", async () => {
        const user = await open();
        const firstName = screen.getByLabelText(account("firstName"));
        await user.clear(firstName);
        await user.type(firstName, "Rahimul");
        await save(user);
        expect(mockClerk.user.update).toHaveBeenCalledWith({
            firstName: "Rahimul",
            lastName: "Khan",
        });
        expect(mockBack).toHaveBeenCalled();
    });

    it("asks for the password when the sign-in is too old to change a username", async () => {
        mockClerk.user.update.mockRejectedValueOnce(tooOld());
        const user = await open();
        const username = screen.getByLabelText(account("username"));
        await user.clear(username);
        await user.type(username, "rahim_khan");
        expect(screen.queryByLabelText(account("currentPassword"))).toBeNull();
        await save(user);

        // Not an error: a question, with the reason for it.
        expect(screen.getByText(account("confirmWithPassword"))).toBeTruthy();
        expect(screen.queryByText(account("genericError"))).toBeNull();
        expect(mockBack).not.toHaveBeenCalled();
        // Nothing to save with until the password is typed.
        expect(
            screen.getByRole("button", { name: account("save") }).props.accessibilityState,
        ).toMatchObject({ disabled: true });

        await user.type(screen.getByLabelText(account("currentPassword")), "my-pass-1");
        await save(user);
        expect(mockClerk.session.attemptFirstFactorVerification).toHaveBeenCalledWith({
            strategy: "password",
            password: "my-pass-1",
        });
        expect(mockClerk.user.update).toHaveBeenCalledTimes(2);
        expect(mockClerk.user.update).toHaveBeenLastCalledWith({
            username: "rahim_khan",
            firstName: "Rahim",
            lastName: "Khan",
        });
        expect(mockBack).toHaveBeenCalled();
    });

    it("says a wrong password is wrong, and lets it be typed again", async () => {
        mockClerk.user.update.mockRejectedValueOnce(tooOld());
        mockClerk.session.attemptFirstFactorVerification.mockRejectedValueOnce(
            new MockClerkError("form_password_incorrect", 422),
        );
        const user = await open();
        const username = screen.getByLabelText(account("username"));
        await user.clear(username);
        await user.type(username, "rahim_khan");
        await save(user);
        await user.type(screen.getByLabelText(account("currentPassword")), "not-mine1");
        await save(user);
        expect(screen.getByText(auth("errorPasswordIncorrect"))).toBeTruthy();
        expect(mockClerk.user.update).toHaveBeenCalledTimes(1);
        expect(screen.getByLabelText(account("currentPassword"))).toBeTruthy();
    });

    it("tells an account with no password to sign in again instead", async () => {
        mockClerk.user.passwordEnabled = false;
        mockClerk.user.update.mockRejectedValueOnce(tooOld());
        const user = await open();
        const username = screen.getByLabelText(account("username"));
        await user.clear(username);
        await user.type(username, "rahim_khan");
        await save(user);
        expect(screen.getByText(account("signInAgain"))).toBeTruthy();
        expect(screen.queryByLabelText(account("currentPassword"))).toBeNull();
    });
});
