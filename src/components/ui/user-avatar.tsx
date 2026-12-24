import { Avatar } from "@mui/material";

import { getFileUrl, type User } from "#/lib/client";
import { BRAND_COLOR } from "#/lib/theme";

type UserAvatarProps = {
  size: number;
  user: Pick<User, "avatar" | "name"> | undefined;
};

/** A person's photo, or the first letter of their name. The name always stands beside it, so it has no text of its own. */
export default function UserAvatar({ size, user }: UserAvatarProps) {
  return (
    <Avatar
      alt={""}
      aria-hidden
      src={user?.avatar ? getFileUrl(user.avatar) : undefined}
      sx={{ bgcolor: BRAND_COLOR, color: "#fff", fontSize: size * 0.45, fontWeight: 700, height: size, width: size }}
    >
      {Array.from(user?.name ?? "")[0]?.toUpperCase()}
    </Avatar>
  );
}
