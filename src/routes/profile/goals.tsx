import { Add, CheckCircle, Flag, RadioButtonUnchecked } from "@mui/icons-material";
import { IconButton, List, ListItem, ListItemButton, ListItemText, Tooltip, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { flushSync } from "react-dom";

import { EmptyState, ListSkeleton, LoadError } from "#/components/ui/data-states";
import DeleteDialog from "#/components/ui/delete-dialog";
import Page, { Section } from "#/components/ui/page";
import { useApp } from "#/hooks/use-app";
import { useResource } from "#/hooks/use-resource";
import { getProfile, updateProfile } from "#/lib/client";
import { formatDate, isPast, toDateValue } from "#/lib/format";
import { pageHead } from "#/lib/seo";
import { type Goal } from "#/lib/types";

import GoalDialog from "./-components/goal-dialog";

export const Route = createFileRoute("/profile/goals")({ component: Goals, head: () => pageHead("Goals") });

/** A goal with its place in the saved list, since goals have no ID. */
type Entry = { goal: Goal; index: number };

const getToggleId = (index: number) => `goal-${index}`;

function Goals() {
  const { notify, user } = useApp();
  const { data: profile, failed, reload, setData: setProfile } = useResource(() => getProfile(user?.id ?? ""));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [toggling, setToggling] = useState(false);
  // The goal the open dialog works on, or undefined for a new one.
  const [selected, setSelected] = useState<Entry>();

  const goals = profile?.goals ?? [];
  const entries = goals.map((goal, index) => ({ goal, index }));
  const open = entries.filter(({ goal }) => !goal.completed);
  const completed = entries.filter(({ goal }) => goal.completed);
  const empty = goals.length === 0;

  const save = async (value: Goal[]) => {
    if (!profile) return;
    const result = await updateProfile(profile.id, { goals: value });
    flushSync(() => setProfile(result));
  };

  const replace = (index: number, value: Goal) => save(goals.map((item, i) => (i === index ? value : item)));

  const handleSave = async (value: Goal) => {
    await (selected ? replace(selected.index, value) : save([...goals, value]));
    notify(selected ? "Changes saved." : "Goal added.", "success");
  };

  const handleToggle = async ({ goal, index }: Entry) => {
    setToggling(true);
    try {
      await replace(index, { ...goal, completed: goal.completed ? undefined : toDateValue() });
      // The goal moved to the other list, so the keyboard focus follows it.
      document.getElementById(getToggleId(index))?.focus({ preventScroll: true });
      notify(goal.completed ? "Goal reopened." : "Goal completed.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Something went wrong. Try again.", "error");
    }
    setToggling(false);
  };

  const handleDelete = async () => {
    await save(goals.filter((_, index) => index !== selected?.index));
    setDialogOpen(false);
    notify("Goal deleted.", "success");
  };

  const openDialog = (entry?: Entry) => {
    setSelected(entry);
    setDialogOpen(true);
  };

  const action = { icon: <Add />, label: "New Goal", onClick: () => openDialog() };
  // Ignores a second tap while the first is saved. Disabling the buttons would drop the keyboard focus.
  const listProps = { onOpen: openDialog, onToggle: (entry: Entry) => !toggling && void handleToggle(entry) };

  return (
    <Page title={"Goals"} parent={"/profile"} action={profile && !empty ? action : undefined}>
      <GoalDialog
        open={dialogOpen}
        data={selected?.goal}
        onDelete={() => setConfirming(true)}
        onSave={handleSave}
        onClose={() => setDialogOpen(false)}
      />
      <DeleteDialog
        open={confirming}
        title={"Delete Goal?"}
        description={"The goal and its notes will be removed from your list. This cannot be undone."}
        onDelete={handleDelete}
        onClose={() => setConfirming(false)}
      />
      {profile ? (
        empty ? (
          <EmptyState action={action} icon={<Flag />} title={"No Goals Yet"}>
            Set something to work toward, with a date if it has one. Only you can see your goals.
          </EmptyState>
        ) : (
          <>
            {open.length > 0 ? (
              <Section>
                <GoalList entries={open} {...listProps} />
              </Section>
            ) : (
              <Typography color={"textSecondary"} sx={{ marginBottom: 3, paddingInline: 2 }}>
                Every goal is completed. Add a new one when you are ready.
              </Typography>
            )}
            {completed.length > 0 && (
              <>
                <Typography variant={"h2"} sx={{ marginBottom: 1, marginTop: 3, paddingInline: 2 }}>
                  Completed
                </Typography>
                <Section>
                  <GoalList entries={completed} {...listProps} />
                </Section>
              </>
            )}
          </>
        )
      ) : failed ? (
        <LoadError onRetry={reload}>Your goals could not be loaded.</LoadError>
      ) : (
        <ListSkeleton height={72} label={"Loading Goals"} />
      )}
    </Page>
  );
}

type GoalListProps = { entries: Entry[]; onOpen: (entry: Entry) => void; onToggle: (entry: Entry) => void };

function GoalList(props: GoalListProps) {
  return (
    <List disablePadding>
      {props.entries.map((entry, position) => {
        const { goal, index } = entry;
        return (
          <ListItem
            key={index}
            divider={position < props.entries.length - 1}
            secondaryAction={
              <Tooltip title={goal.completed ? "Reopen" : "Complete"}>
                <IconButton
                  id={getToggleId(index)}
                  aria-label={`${goal.completed ? "Reopen" : "Complete"} ${goal.title}`}
                  color={"primary"}
                  edge={"end"}
                  onClick={() => props.onToggle(entry)}
                >
                  {goal.completed ? (
                    <CheckCircle
                      sx={{
                        "@keyframes pop": { from: { transform: "scale(0.6)" } },
                        animation: "pop 220ms var(--ease)",
                        fontSize: 28,
                      }}
                    />
                  ) : (
                    <RadioButtonUnchecked sx={{ fontSize: 28 }} />
                  )}
                </IconButton>
              </Tooltip>
            }
            disablePadding
          >
            <ListItemButton sx={{ minHeight: 72 }} onClick={() => props.onOpen(entry)}>
              <ListItemText
                disableTypography
                primary={
                  <Typography
                    color={goal.completed ? "textSecondary" : undefined}
                    sx={{ fontSize: "1.0625rem", fontWeight: 700 }}
                  >
                    {goal.title}
                  </Typography>
                }
                secondary={<GoalDetails goal={goal} />}
                sx={{ overflowWrap: "anywhere", paddingRight: 2 }}
              />
            </ListItemButton>
          </ListItem>
        );
      })}
    </List>
  );
}

function GoalDetails({ goal }: { goal: Goal }) {
  if (goal.completed) return <Typography color={"textSecondary"}>Completed {formatDate(goal.completed)}</Typography>;
  const late = goal.due ? isPast(goal.due) : false;

  return (
    <>
      {goal.description && (
        <Typography
          color={"textSecondary"}
          sx={{ display: "-webkit-box", overflow: "hidden", WebkitBoxOrient: "vertical", WebkitLineClamp: 2 }}
        >
          {goal.description}
        </Typography>
      )}
      {goal.due && (
        <Typography color={late ? "warning" : "textSecondary"} sx={{ fontWeight: late ? 700 : 400 }}>
          {late ? "Was due" : "Due"} {formatDate(goal.due)}
        </Typography>
      )}
    </>
  );
}
