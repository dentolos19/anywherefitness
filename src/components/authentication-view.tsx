import { Alert, Box, Button, Container, Paper, Stack, TextField } from "@mui/material";
import { type FormEvent, useState } from "react";

import { useApp } from "#/components/app-context";
import PageTitle from "#/components/page-title";
import { loginUser, registerUser } from "#/lib/database";
import { useAction } from "#/lib/hooks";
import { TEXT_LIMITS } from "#/lib/limits";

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

  const handleMode = (value: "login" | "register") => {
    setMode(value);
    setError("");
  };

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => setUser(await loginUser({ username, password })));
  };

  const handleRegister = (event: FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      setMismatch(true);
      return;
    }
    void run(async () => setUser(await registerUser({ name, username, email, password })));
  };

  return (
    <Container sx={{ my: 2 }}>
      <PageTitle>{mode === "login" ? "Sign In" : "Sign Up"}</PageTitle>
      <Paper sx={{ maxWidth: 400, mx: "auto", padding: 2 }}>
        <Box sx={{ marginBottom: 1 }}>
          <img src={"/assets/title.png"} alt={"Anywhere Fitness"} />
        </Box>
        {error && (
          <Alert severity={"error"} sx={{ marginBottom: 2 }}>
            {error}
          </Alert>
        )}
        {mode === "login" ? (
          <Box component={"form"} key={"login"} onSubmit={handleLogin}>
            <Stack spacing={2}>
              <TextField
                label={"Username"}
                name={"username"}
                type={"text"}
                autoComplete={"username"}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                slotProps={{ htmlInput: { autoCapitalize: "none" } }}
                required
              />
              <TextField
                label={"Password"}
                name={"password"}
                type={"password"}
                autoComplete={"current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </Stack>
            <Box
              sx={{
                display: "flex",
                marginTop: 2,
                gap: 1,
                "&>*": { flexGrow: 1 },
              }}
            >
              <Button type={"submit"} variant={"contained"} loading={pending}>
                Sign In
              </Button>
              <Button type={"button"} variant={"outlined"} disabled={pending} onClick={() => handleMode("register")}>
                Sign Up
              </Button>
            </Box>
          </Box>
        ) : (
          <Box component={"form"} key={"register"} onSubmit={handleRegister}>
            <Stack spacing={2}>
              <TextField
                label={"Name"}
                name={"name"}
                type={"text"}
                autoComplete={"name"}
                value={name}
                onChange={(event) => setName(event.target.value)}
                slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.name } }}
                required
              />
              <TextField
                label={"Username"}
                name={"username"}
                type={"text"}
                autoComplete={"username"}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                slotProps={{ htmlInput: { autoCapitalize: "none", maxLength: TEXT_LIMITS.username } }}
                required
              />
              <TextField
                label={"Email"}
                name={"email"}
                type={"email"}
                autoComplete={"email"}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.email } }}
                required
              />
              <TextField
                label={"Password"}
                name={"password"}
                type={"password"}
                autoComplete={"new-password"}
                helperText={"Use at least eight characters."}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setMismatch(false);
                }}
                slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.password, minLength: 8 } }}
                required
              />
              <TextField
                label={"Confirm Password"}
                name={"confirm-password"}
                type={"password"}
                autoComplete={"new-password"}
                error={mismatch}
                helperText={mismatch && "The passwords do not match."}
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  setMismatch(false);
                }}
                slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.password, minLength: 8 } }}
                required
              />
            </Stack>
            <Box
              sx={{
                display: "flex",
                marginTop: 2,
                gap: 1,
                "&>*": { flexGrow: 1 },
              }}
            >
              <Button type={"button"} variant={"outlined"} disabled={pending} onClick={() => handleMode("login")}>
                Sign In
              </Button>
              <Button type={"submit"} variant={"contained"} loading={pending}>
                Sign Up
              </Button>
            </Box>
          </Box>
        )}
      </Paper>
    </Container>
  );
}
