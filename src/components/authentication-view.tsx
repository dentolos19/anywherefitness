import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Alert, Box, Button, IconButton, InputAdornment, Link, Stack, TextField, Typography } from "@mui/material";
import { type ComponentProps, type FormEvent, useState } from "react";

import { useAction } from "#/hooks/use-action";
import { useApp } from "#/hooks/use-app";
import { loginUser, registerUser } from "#/lib/client";
import { TEXT_LIMITS } from "#/lib/limits";
import { BRAND_COLOR } from "#/lib/theme";

export default function AuthenticationView() {
  const { setUser } = useApp();
  const { error, pending, run, setError } = useAction();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [mismatch, setMismatch] = useState(false);
  const registering = mode === "register";

  const handleMode = () => {
    setMode(registering ? "login" : "register");
    setError("");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (registering && password !== confirmPassword) {
      setMismatch(true);
      return;
    }
    void run(async () =>
      setUser(
        registering
          ? await registerUser({ name, username, email, password })
          : await loginUser({ identifier: email, password }),
      ),
    );
  };

  return (
    <Box
      sx={{
        display: { md: "grid" },
        gridTemplateColumns: "1fr 1fr",
        minHeight: { md: "calc(100dvh - var(--header-height) - var(--bottom-inset))" },
      }}
    >
      <Box
        sx={{
          bgcolor: BRAND_COLOR,
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          gap: 4,
          justifyContent: "center",
          overflow: "hidden",
          position: "relative",
          paddingBottom: { xs: 2.5, md: 6 },
          paddingTop: { xs: 1, md: 6 },
          paddingInline: { xs: 2, sm: 4, md: 8 },
        }}
      >
        <Lanes />
        <Box
          component={"img"}
          src={"/icon.png"}
          alt={""}
          // The header already shows the logo where the panel is short.
          sx={{ display: { xs: "none", md: "block" }, height: 160, position: "relative", width: 160 }}
        />
        <Typography
          sx={{
            fontSize: { xs: "1.75rem", md: "3.5rem" },
            fontStretch: "75%",
            fontWeight: 800,
            lineHeight: 1.05,
            maxWidth: { xs: 320, md: 520 },
            position: "relative",
          }}
        >
          A fitness community with simple workout tracking
        </Typography>
      </Box>
      <Box
        component={"form"}
        // A new form for each mode keeps a password manager from filling the wrong fields.
        key={mode}
        onSubmit={handleSubmit}
        sx={{ alignSelf: "center", marginInline: "auto", maxWidth: 480, padding: { xs: 2, sm: 4 }, width: "100%" }}
      >
        <Typography variant={"h1"} sx={{ marginBlock: { xs: 1, md: 0 }, marginBottom: "20px !important" }}>
          {registering ? "Create Your Account" : "Sign In"}
        </Typography>
        <Stack spacing={2}>
          {registering && (
            <TextField
              label={"Name"}
              name={"name"}
              autoComplete={"name"}
              helperText={"Shown on everything you post."}
              value={name}
              onChange={(event) => setName(event.target.value)}
              slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.name } }}
              required
            />
          )}
          {registering && (
            <TextField
              label={"Username"}
              name={"username"}
              autoComplete={"nickname"}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              slotProps={{
                htmlInput: {
                  autoCapitalize: "none",
                  autoCorrect: "off",
                  maxLength: TEXT_LIMITS.username,
                  spellCheck: false,
                },
              }}
              required
            />
          )}
          <TextField
            label={"Email"}
            name={"email"}
            // Signing in also accepts a username, which an email field would refuse
            type={registering ? "email" : "text"}
            autoComplete={"username"}
            helperText={registering && "Only you can see this."}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            slotProps={{
              htmlInput: {
                autoCapitalize: "none",
                autoCorrect: "off",
                inputMode: "email",
                maxLength: TEXT_LIMITS.email,
                spellCheck: false,
              },
            }}
            required
          />
          <PasswordField
            label={"Password"}
            name={"password"}
            autoComplete={registering ? "new-password" : "current-password"}
            helperText={registering && "Use at least eight characters."}
            minLength={registering ? 8 : undefined}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setMismatch(false);
            }}
          />
          {registering && (
            <PasswordField
              label={"Confirm Password"}
              name={"confirm-password"}
              autoComplete={"new-password"}
              error={mismatch}
              helperText={mismatch && "The passwords do not match."}
              minLength={8}
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setMismatch(false);
              }}
            />
          )}
          {error && <Alert severity={"error"}>{error}</Alert>}
          <Button type={"submit"} variant={"contained"} size={"large"} loading={pending} sx={{ minHeight: 56 }}>
            {registering ? "Create Account" : "Sign In"}
          </Button>
          <Typography variant={"body2"} color={"textSecondary"} sx={{ textAlign: "center" }}>
            By {registering ? "creating an account" : "signing in"}, you agree to the{" "}
            <Link href={"https://dennise.me/terms"} rel={"noopener"} target={"_blank"}>
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href={"https://dennise.me/privacy"} rel={"noopener"} target={"_blank"}>
              Privacy Policy
            </Link>
            .
          </Typography>
        </Stack>
        <Box
          sx={{
            alignItems: "center",
            borderTop: 1,
            borderColor: "divider",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            marginTop: 3,
            paddingTop: 1.5,
          }}
        >
          <Typography>{registering ? "Already have an account?" : "New to Anywhere Fitness?"}</Typography>
          <Button type={"button"} disabled={pending} onClick={handleMode} sx={{ marginRight: -1.5 }}>
            {registering ? "Sign In" : "Create Account"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

/** The bend of a running track, drawn once as the page opens. */
function Lanes() {
  return (
    <Box
      component={"svg"}
      viewBox={"0 0 600 900"}
      preserveAspectRatio={"xMaxYMax slice"}
      aria-hidden
      sx={{
        "@keyframes draw": { from: { strokeDashoffset: 1 } },
        "& path": { animation: "draw 1.2s var(--ease) backwards", strokeDasharray: 1 },
        display: { xs: "none", md: "block" },
        height: "100%",
        inset: 0,
        position: "absolute",
        width: "100%",
      }}
    >
      {Array.from({ length: 7 }, (_, lane) => {
        const inset = lane * 44;
        return (
          <path
            key={lane}
            d={`M${600 - inset} -10V500A${400 - inset} ${400 - inset} 0 0 1 ${200} ${900 - inset}H-900`}
            fill={"none"}
            pathLength={1}
            stroke={"rgb(255 255 255 / 16%)"}
            strokeWidth={3}
            style={{ animationDelay: `${lane * 60}ms` }}
          />
        );
      })}
    </Box>
  );
}

type PasswordFieldProps = ComponentProps<typeof TextField> & { minLength?: number };

/** A password that can be shown, since typing one blind on a phone goes wrong. */
function PasswordField({ minLength, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      slotProps={{
        htmlInput: { autoCapitalize: "none", maxLength: TEXT_LIMITS.password, minLength, spellCheck: false },
        input: {
          endAdornment: (
            <InputAdornment position={"end"}>
              <IconButton
                aria-label={`Show ${props.label as string}`}
                aria-pressed={visible}
                edge={"end"}
                onClick={() => setVisible((visible) => !visible)}
              >
                {visible ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
      required
    />
  );
}
