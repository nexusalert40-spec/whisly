import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SvgXml } from "react-native-svg";

import { SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { lovable, NativeSignInError } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { agreementForSignUp, recordAgreement } from "@/lib/agreement";
import { readable } from "@/lib/layout";
import { signIn, useSession } from "@/lib/supabase-auth";
import { space, useAppColorScheme } from "@/lib/theme";

const GOOGLE_G =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>';

type Mode = "in" | "new";

function GoogleButton({ disabled, onPress }: { disabled: boolean; onPress: () => void }) {
  const dark = useAppColorScheme() === "dark";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className="min-h-[48px] flex-row items-center justify-center rounded-control active:opacity-70"
      style={{
        backgroundColor: dark ? "#131314" : "#FFFFFF",
        borderWidth: 1,
        borderColor: dark ? "#8E918F" : "#747775",
        paddingHorizontal: 12,
        gap: 10,
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <View accessible={false}>
        <SvgXml xml={GOOGLE_G} width={18} height={18} />
      </View>
      <Text className="font-outfit-medium text-[14px]" style={{ color: dark ? "#E3E3E3" : "#1F1F1F", lineHeight: 20 }}>
        Continue with Google
      </Text>
    </Pressable>
  );
}

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const [mode, setMode] = useState<Mode>("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    // Any way of signing in ends here: the account takes the agreement, then home opens.
    if (!session) return;
    void recordAgreement().catch(() => {});
    router.replace("/home");
  }, [session]);

  const submit = async () => {
    const address = email.trim().toLowerCase();
    setNotice("");
    if (!/^\S+@\S+\.\S+$/.test(address)) return setProblem("Enter your email address.");
    if (password.length < 6) return setProblem("Your password needs at least 6 characters.");
    if (mode === "new" && name.trim().length < 2) return setProblem("Enter the name you want to appear on Whisly.");
    setProblem("");
    setBusy(true);
    try {
      if (mode === "in") {
        await signIn(address, password);
      } else {
        const agreement = await agreementForSignUp();
        const { data, error } = await supabase.auth.signUp({
          email: address,
          password,
          options: { data: { full_name: name.trim(), ...agreement } },
        });
        if (error) throw error;
        if (!data.session) {
          setMode("in");
          setNotice("Check your email to confirm your account, then sign in here.");
        }
      }
    } catch {
      setProblem(
        mode === "in"
          ? "That email and password don't match a Whisly account."
          : "This account couldn't be created. If you already have one, sign in instead.",
      );
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setProblem("");
    setNotice("");
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google");
    setBusy(false);
    if (!result.error) return;
    if (result.error instanceof NativeSignInError && result.error.code === "cancelled") return;
    setProblem("Google sign-in didn't finish. Try again.");
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...readable,
          flexGrow: 1,
          paddingTop: insets.top + space.pause,
          paddingBottom: insets.bottom + space.group,
          paddingHorizontal: space.margin,
        }}
      >
        <Text accessibilityRole="header" className="font-outfit-light text-[34px]" style={{ lineHeight: 42, letterSpacing: 0.5 }}>
          whisly
        </Text>
        <Text className="mt-inline text-[17px] text-muted-foreground" style={{ lineHeight: 24 }}>
          The same account as on whisly.online.
        </Text>

        <View className="mt-group">
          <SegmentedControl
            options={[
              { label: "Sign in", value: "in" },
              { label: "Create account", value: "new" },
            ]}
            value={mode}
            onChange={(next) => {
              setMode(next);
              setProblem("");
            }}
          />
        </View>

        <View className="mt-inset gap-item">
          {mode === "new" ? (
            <Input
              accessibilityLabel="Name"
              placeholder="Name"
              value={name}
              onChangeText={setName}
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
            />
          ) : null}
          <Input
            accessibilityLabel="Email"
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
          />
          <Input
            accessibilityLabel="Password"
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete={mode === "in" ? "current-password" : "new-password"}
            textContentType={mode === "in" ? "password" : "newPassword"}
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
          />
          {problem ? (
            <Text accessibilityRole="alert" className="text-[15px] text-destructive">
              {problem}
            </Text>
          ) : null}
          {notice ? <Text className="text-[15px]">{notice}</Text> : null}
          <Button disabled={busy} onPress={() => void submit()}>
            {mode === "in" ? "Sign in" : "Create account"}
          </Button>
        </View>

        <Text className="my-inset text-center text-[13px] text-muted-foreground">or</Text>
        <GoogleButton disabled={busy} onPress={() => void google()} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
