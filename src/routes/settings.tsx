import { Edit } from "@mui/icons-material";
import { Avatar, Badge, Box, Button, Container, IconButton, Paper, Stack, TextField, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";

import { useApp } from "#/components/app-context";
import ImagePicker from "#/components/image-picker";
import { getFileUrl, logoutUser, updateUser } from "#/lib/database";
import { TEXT_LIMITS } from "#/lib/limits";

export const Route = createFileRoute("/settings")({ component: Page });

function Page() {
  const { notify, user, setUser } = useApp();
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
    setUser(await updateUser(form));
    notify(message, "success");
  };

  const handleUpload = (file: File) => run("avatar", () => update("avatar", file, "Your avatar has been updated."));

  const handleUpdate = (event: FormEvent) => {
    event.preventDefault();
    void run("name", () => update("name", name, "Your account has been updated."));
  };

  const handleLogout = () =>
    run("sign-out", async () => {
      await logoutUser();
      setUser(undefined);
    });

  return (
    <Container sx={{ my: 2 }}>
      <Stack
        spacing={1}
        sx={{
          maxWidth: 600,
          mx: "auto",
        }}
      >
        <Paper sx={{ padding: 2 }}>
          <Typography variant={"h5"} component={"h1"} align={"center"} sx={{ marginBottom: 2 }}>
            Account
          </Typography>
          <Box sx={{ display: "flex", my: 2, justifyContent: "center" }}>
            <Badge
              overlap={"circular"}
              // The badge holds a button here, so it must not be hidden from assistive technology.
              slotProps={{ badge: { "aria-hidden": false } }}
              anchorOrigin={{
                horizontal: "right",
                vertical: "bottom",
              }}
              badgeContent={
                <ImagePicker onError={(message) => notify(message, "error")} onPick={handleUpload}>
                  {(open) => (
                    <IconButton
                      aria-label={"Change Avatar"}
                      loading={pending === "avatar"}
                      disabled={pending !== undefined}
                      onClick={open}
                    >
                      <Edit />
                    </IconButton>
                  )}
                </ImagePicker>
              }
            >
              <Avatar
                alt={""}
                src={user?.avatar && getFileUrl(user.avatar)}
                sx={{
                  width: 100,
                  height: 100,
                }}
              />
            </Badge>
          </Box>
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
            <Button type={"submit"} variant={"contained"} loading={pending === "name"} disabled={pending !== undefined}>
              Save Changes
            </Button>
          </Stack>
          <Box
            sx={{
              display: "flex",
              marginTop: 2,
              gap: 1,
              "&>*": { flexGrow: 1 },
            }}
          >
            <Button
              color={"info"}
              variant={"outlined"}
              onClick={() => notify("Changing your email is not available yet.")}
            >
              Change Email
            </Button>
            <Button
              color={"info"}
              variant={"outlined"}
              onClick={() => notify("Changing your password is not available yet.")}
            >
              Change Password
            </Button>
          </Box>
          <Button
            color={"error"}
            variant={"outlined"}
            fullWidth
            sx={{ marginTop: 1 }}
            loading={pending === "sign-out"}
            disabled={pending !== undefined}
            onClick={handleLogout}
          >
            Sign Out
          </Button>
        </Paper>
      </Stack>
    </Container>
  );
}
