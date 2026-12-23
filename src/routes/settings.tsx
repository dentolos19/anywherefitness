import { PhotoCamera } from "@mui/icons-material";
import { Box, Button, Divider, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";
import { createFileRoute } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";

import { useApp } from "#/components/app-context";
import ImagePicker from "#/components/image-picker";
import Page, { Section } from "#/components/page";
import UserAvatar from "#/components/user-avatar";
import { logoutUser, updateUser } from "#/lib/database";
import { createHead } from "#/lib/head";
import { TEXT_LIMITS } from "#/lib/limits";

export const Route = createFileRoute("/settings")({ component: Settings, head: createHead("Settings") });

function Settings() {
  const { notify, user, setUser } = useApp();
  const { mode, setMode } = useColorScheme();
  const [name, setName] = useState(user?.name || "");

  const [pending, setPending] = useState<"avatar" | "name" | "sign-out">();

  const run = async (kind: "avatar" | "name" | "sign-out", action: () => Promise<unknown>) => {
    setPending(kind);
    try {
      await action();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Something went wrong. Try again.", "error");
    }
    setPending(undefined);
  };

  const update = async (field: "avatar" | "name", value: File | string, message: string) => {
    const form = new FormData();
    form.append(field, value);
    const user = await updateUser(form);
    setUser(user);
    setName(user.name);
    notify(message, "success");
  };

  const handleUpload = (file: File) => run("avatar", () => update("avatar", file, "Photo updated."));

  const handleUpdate = (event: FormEvent) => {
    event.preventDefault();
    void run("name", () => update("name", name, "Name updated."));
  };

  const handleLogout = () =>
    run("sign-out", async () => {
      await logoutUser();
      setUser(undefined);
    });

  return (
    <Page title={"Settings"} parent={"/profile"}>
      <Section label={"Profile"} padded>
        <Stack direction={"row"} spacing={2} sx={{ alignItems: "center", marginBottom: 3 }}>
          <UserAvatar user={user} size={88} />
          <ImagePicker onError={(message) => notify(message, "error")} onPick={handleUpload}>
            {(open, preparing) => (
              <Button
                variant={"outlined"}
                startIcon={<PhotoCamera />}
                loading={preparing || pending === "avatar"}
                disabled={pending !== undefined}
                onClick={open}
              >
                Change Photo
              </Button>
            )}
          </ImagePicker>
        </Stack>
        <Stack component={"form"} spacing={2} onSubmit={handleUpdate}>
          <TextField
            type={"text"}
            label={"Name"}
            autoComplete={"name"}
            value={name}
            onChange={(event) => setName(event.target.value)}
            slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.name } }}
            required
          />
          <Button
            type={"submit"}
            variant={"contained"}
            loading={pending === "name"}
            disabled={pending !== undefined || !name.trim() || name.trim() === user?.name}
          >
            Save Name
          </Button>
        </Stack>
        <Typography color={"textSecondary"} sx={{ marginTop: 2 }}>
          Everyone with an account can see your name, username, and photo. Only you can see your email, goals, and
          workouts.
        </Typography>
      </Section>
      <Section label={"Appearance"} padded>
        <Typography variant={"h2"} id={"appearance"} sx={{ marginBottom: 1 }}>
          Appearance
        </Typography>
        <Typography color={"textSecondary"} sx={{ marginBottom: 2 }}>
          Light is easier to read in the sun.
        </Typography>
        <ToggleButtonGroup
          aria-labelledby={"appearance"}
          color={"primary"}
          exclusive
          fullWidth
          value={mode ?? "system"}
          onChange={(_, value: typeof mode | null) => value && setMode(value)}
        >
          {(["system", "light", "dark"] as const).map((value) => (
            <ToggleButton key={value} value={value} sx={{ minHeight: 48 }}>
              {{ dark: "Dark", light: "Light", system: "Automatic" }[value]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Section>
      <Section label={"Account"} padded>
        <Typography variant={"h2"} sx={{ marginBottom: 1 }}>
          Account
        </Typography>
        <Typography sx={{ overflowWrap: "anywhere" }}>{user?.username}</Typography>
        <Typography color={"textSecondary"} sx={{ marginBottom: 2, overflowWrap: "anywhere" }}>
          {user?.email}
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, "& > *": { flex: "1 1 160px" } }}>
          <Button variant={"outlined"} onClick={() => notify("Changing your email is not available yet.")}>
            Change Email
          </Button>
          <Button variant={"outlined"} onClick={() => notify("Changing your password is not available yet.")}>
            Change Password
          </Button>
        </Box>
        <Divider sx={{ marginBlock: 2 }} />
        <Button
          color={"error"}
          variant={"outlined"}
          fullWidth
          loading={pending === "sign-out"}
          disabled={pending !== undefined}
          onClick={handleLogout}
        >
          Sign Out
        </Button>
      </Section>
    </Page>
  );
}
