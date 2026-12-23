import { Add, Flag, TaskAlt } from "@mui/icons-material";
import { IconButton, List, ListItem, ListItemButton, ListItemText, Tooltip, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import { EmptyState, ListSkeleton, LoadError } from "#/components/data-states";
import Page, { Section } from "#/components/page";
import ConfirmDialog from "#/dialogs/confirm-dialog";
import GoalDialog from "#/dialogs/goal-dialog";
import { getProfile, updateProfile } from "#/lib/database";
import { formatDate, isPast } from "#/lib/format";
import { createHead } from "#/lib/head";
import { useResource } from "#/lib/hooks";
import { type Goal } from "#/lib/types";

export const Route = createFileRoute("/profile/goals")({ component: Goals, head: createHead("Goals") });

function Goals() {
  const { notify, user } = useApp();
  const { data: profile, failed, reload, setData: setProfile } = useResource(() => getProfile(user?.id ?? ""));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  // The goal the open dialog works on, or undefined for a new one.
  const [selected, setSelected] = useState<number>();

  const goals = profile?.goals ?? [];
  const goal = selected === undefined ? undefined : goals[selected];

  const save = async (value: Goal[]) => {
    if (profile) setProfile(await updateProfile(profile.id, { goals: value }));
  };

  const handleSave = (value: Goal) =>
    save(goal ? goals.map((item, index) => (index === selected ? value : item)) : [...goals, value]);

  const handleComplete = async () => {
    await save(goals.filter((_, index) => index !== selected));
    notify("Goal completed. Well done!", "success");
  };

  const openDialog = (index?: number) => {
    setSelected(index);
    setDialogOpen(true);
  };

  return (
    <Page
      title={"Goals"}
      parent={"/profile"}
      action={profile && { icon: <Add />, label: "New Goal", onClick: () => openDialog() }}
    >
      <GoalDialog open={dialogOpen} data={goal} onSave={handleSave} onClose={() => setDialogOpen(false)} />
      <ConfirmDialog
        open={confirming}
        title={"Complete Goal?"}
        description={"A completed goal is removed from your list. This cannot be undone."}
        action={"Complete"}
        onConfirm={handleComplete}
        onClose={() => setConfirming(false)}
      />
      {profile ? (
        goals.length > 0 ? (
          <Section>
            <List disablePadding>
              {goals.map((item, index) => (
                <ListItem
                  key={index}
                  divider={index < goals.length - 1}
                  secondaryAction={
                    <Tooltip title={"Complete"}>
                      <IconButton
                        aria-label={`Complete ${item.title}`}
                        color={"primary"}
                        edge={"end"}
                        onClick={() => {
                          setSelected(index);
                          setConfirming(true);
                        }}
                      >
                        <TaskAlt />
                      </IconButton>
                    </Tooltip>
                  }
                  disablePadding
                >
                  <ListItemButton sx={{ minHeight: 72 }} onClick={() => openDialog(index)}>
                    <ListItemText
                      disableTypography
                      primary={<Typography sx={{ fontSize: "1.0625rem", fontWeight: 700 }}>{item.title}</Typography>}
                      secondary={
                        <>
                          {item.description && (
                            <Typography
                              color={"textSecondary"}
                              sx={{
                                display: "-webkit-box",
                                overflow: "hidden",
                                WebkitBoxOrient: "vertical",
                                WebkitLineClamp: 2,
                              }}
                            >
                              {item.description}
                            </Typography>
                          )}
                          {item.due && (
                            <Typography
                              color={isPast(item.due) ? "warning" : "textSecondary"}
                              sx={{ fontWeight: isPast(item.due) ? 700 : 400 }}
                            >
                              {isPast(item.due) ? "Was due" : "Due"} {formatDate(item.due)}
                            </Typography>
                          )}
                        </>
                      }
                      sx={{ overflowWrap: "anywhere", paddingRight: 2 }}
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Section>
        ) : (
          <EmptyState icon={<Flag />} title={"No Goals Yet"}>
            Set something to work toward, with a date if it has one. Only you can see your goals.
          </EmptyState>
        )
      ) : failed ? (
        <LoadError onRetry={reload}>Your goals could not be loaded.</LoadError>
      ) : (
        <ListSkeleton height={72} label={"Loading Goals"} />
      )}
    </Page>
  );
}
