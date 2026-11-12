import { useSession, useUser } from "@clerk/expo";
import { Stack, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import { FormError } from "@/components/auth/FormError";
import { Button, Screen, Text, TextField } from "@/components/ui";
import { clerkErrorMessage } from "@/lib/clerkErrors";
import { useTranslations } from "@/lib/i18n";
import { needsReverification, reverifyWithPassword } from "@/lib/reverification";
import { spacing } from "@/lib/theme";

// Change the Clerk password (accounts that have one — the Account screen
// hides the entry point for Google-only sign-ins). Other sessions are kept:
// a learner changing their password on their own phone shouldn't be signed
// out of the website.
export default function ChangePasswordScreen() {
    const t = useTranslations("mobile.account");
    const router = useRouter();
    const { user } = useUser();
    const { session } = useSession();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const submittingRef = useRef(false);

    const canSave = !!currentPassword && newPassword.length >= 8;

    const save = useCallback(async () => {
        if (!user || !canSave || submittingRef.current) return;
        submittingRef.current = true;
        setBusy(true);
        setError(null);
        try {
            const change = () =>
                user.updatePassword({
                    currentPassword,
                    newPassword,
                    signOutOfOtherSessions: false,
                });
            try {
                await change();
            } catch (err) {
                // More than ten minutes after signing in, Clerk wants to be
                // shown the password again first (see lib/reverification). The
                // learner has just typed it, so nothing more is asked of them.
                if (!session || !needsReverification(err)) throw err;
                await reverifyWithPassword(session, currentPassword);
                await change();
            }
            router.back();
        } catch (err) {
            setError(clerkErrorMessage(err, t("genericError")));
        } finally {
            submittingRef.current = false;
            setBusy(false);
        }
    }, [canSave, currentPassword, newPassword, router, session, t, user]);

    return (
        <Screen edges={["bottom", "left", "right"]}>
            <Stack.Screen options={{ title: t("changePassword") }} />
            <View style={styles.container}>
                <View style={styles.form}>
                    <TextField
                        label={t("currentPassword")}
                        value={currentPassword}
                        onChangeText={setCurrentPassword}
                        secureTextEntry
                        autoComplete="current-password"
                        textContentType="password"
                    />
                    <TextField
                        label={t("newPassword")}
                        value={newPassword}
                        onChangeText={setNewPassword}
                        secureTextEntry
                        autoComplete="new-password"
                        textContentType="newPassword"
                        onSubmitEditing={save}
                    />
                    <Text variant="caption">{t("passwordMinLength")}</Text>

                    <FormError message={error} />

                    <Button
                        title={t("save")}
                        size="lg"
                        loading={busy}
                        disabled={!canSave}
                        onPress={save}
                    />
                </View>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingTop: spacing.lg },
    form: { gap: spacing.md },
});
