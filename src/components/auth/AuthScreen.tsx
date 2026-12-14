import { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Link } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { colors, spacing } from "@/theme/tokens";

type AuthScreenProps = {
  mode: "login" | "register";
};

export function AuthScreen({ mode }: AuthScreenProps) {
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [message, setMessage] = useState("");

  function submit() {
    if (isRegister && !name.trim()) {
      setMessage("Add your name to continue.");
      return;
    }
    if (!email.trim() || !password) {
      setMessage("Enter your email and password to continue.");
      return;
    }
    setMessage("Account sign-in is not connected yet. Your details have not been sent.");
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
    >
      <View style={styles.content}>
        <View style={styles.brand}>
          <Image
            accessibilityLabel="LidShare logo"
            source={require("../../../assets/branding/lidshare-mark.png")}
            style={styles.logo}
          />
          <Text style={styles.brandName}>LidShare</Text>
        </View>

        <View style={styles.intro}>
          <Text style={styles.eyebrow}>SHARE YOUR WORLD</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {isRegister ? "Make room for your moments." : "The smart way to share your journey."}
          </Text>
          <Text style={styles.description}>
            Connect with friends, publish temporary Shares that last 24 hours, and find stories in every format.
          </Text>
        </View>

        <View style={styles.formCard}>
          <View style={styles.formHeading}>
            <Text style={styles.formTitle}>{isRegister ? "Create your account" : "Welcome back"}</Text>
            <Text style={styles.formSubtitle}>
              {isRegister ? "A good moment starts with a hello." : "Log in to continue to your LidShare account."}
            </Text>
          </View>

          {isRegister ? (
            <AuthField
              autoComplete="name"
              label="Your name"
              onChangeText={value => {
                setName(value);
                setMessage("");
              }}
              placeholder="How should we call you?"
              value={name}
            />
          ) : null}
          <AuthField
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            label="Email"
            onChangeText={value => {
              setEmail(value);
              setMessage("");
            }}
            placeholder="you@example.com"
            value={email}
          />
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.passwordField}>
              <TextInput
                autoComplete={isRegister ? "new-password" : "current-password"}
                onChangeText={value => {
                  setPassword(value);
                  setMessage("");
                }}
                placeholder="Enter your password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!passwordVisible}
                style={[styles.input, styles.passwordInput]}
                value={password}
              />
              <Pressable
                accessibilityLabel={passwordVisible ? "Hide password" : "Show password"}
                accessibilityRole="button"
                onPress={() => setPasswordVisible(value => !value)}
                hitSlop={8}
              >
                <MaterialIcons
                  color={colors.textMuted}
                  name={passwordVisible ? "visibility-off" : "visibility"}
                  size={19}
                />
              </Pressable>
            </View>
          </View>

          {message ? (
            <Text accessibilityRole="alert" style={styles.formMessage}>{message}</Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={submit}
            style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}
          >
            <Text style={styles.submitText}>{isRegister ? "Create account" : "Log in"}</Text>
            <MaterialIcons color={colors.background} name="arrow-forward" size={18} />
          </Pressable>

          <View style={styles.switchAccount}>
            <Text style={styles.switchText}>
              {isRegister ? "Already have an account?" : "Don't have an account?"}
            </Text>
            <Link href={isRegister ? "/login" : "/register"} asChild>
              <Pressable>
                <Text style={styles.switchLink}>{isRegister ? "Log in" : "Sign up"}</Text>
              </Pressable>
            </Link>
          </View>
        </View>

        <Text style={styles.footer}>
          By continuing, you agree to LidShare's Terms of Service and Privacy Policy.
        </Text>
      </View>
    </ScrollView>
  );
}

function AuthField({
  label,
  value,
  onChangeText,
  placeholder,
  autoCapitalize,
  autoComplete,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoComplete?: "email" | "name";
  keyboardType?: "default" | "email-address";
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        keyboardType={keyboardType}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.md,
  },
  content: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    gap: spacing.lg,
    paddingVertical: spacing.xl,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  brandName: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  intro: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.8,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "700",
    lineHeight: 39,
    letterSpacing: -1,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  formCard: {
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  formHeading: {
    gap: 5,
    marginBottom: spacing.xs,
  },
  formTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  formSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  input: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    color: colors.text,
    backgroundColor: colors.background,
    fontSize: 13,
  },
  passwordField: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    paddingRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  passwordInput: {
    flex: 1,
    borderWidth: 0,
    backgroundColor: "transparent",
  },
  formMessage: {
    color: "#FFAA91",
    fontSize: 12,
    lineHeight: 18,
  },
  submitButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    marginTop: spacing.xs,
    borderRadius: 12,
    backgroundColor: colors.accent,
  },
  submitText: {
    color: colors.background,
    fontSize: 13,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.8,
  },
  switchAccount: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  switchText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  switchLink: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: "700",
  },
  footer: {
    color: colors.textMuted,
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
  },
});
