import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";

import { createAsset, deleteAsset, MAX_FORM_SIZE } from "#/lib/database/assets";
import { authError, requireUser } from "#/lib/database/auth";
import { user } from "#/lib/database/schema";
import { getDatabase } from "#/lib/database/server";
import { logError, readForm, rejectMethod } from "#/lib/http.server";
import { isWithinLimits, MAX_ASSET_SIZE } from "#/lib/limits";
import { limitRequest } from "#/lib/rate-limit";

async function PATCH({ request }: { request: Request }) {
  let avatarId = "";

  try {
    const currentUser = await requireUser(request);
    const limited = await limitRequest("UPLOAD_LIMIT", currentUser.id);
    if (limited) return limited;

    const form = await readForm(request, MAX_FORM_SIZE);
    const avatar = form.get("avatar");
    const name = form.get("name");
    const updates: { avatar?: string; name?: string } = {};

    if (typeof name === "string" && name.trim()) updates.name = name.trim();
    if (updates.name && !isWithinLimits({ name: updates.name })) {
      return Response.json({ error: "The name is too long." }, { status: 400 });
    }
    if (avatar instanceof File && avatar.size > 0) {
      if (!avatar.type.startsWith("image/")) {
        return Response.json({ error: "The avatar must be an image." }, { status: 400 });
      }
      if (avatar.size > MAX_ASSET_SIZE) {
        return Response.json({ error: "The avatar must be no larger than 50 MB." }, { status: 400 });
      }
      avatarId = (await createAsset(avatar)).id;
      updates.avatar = avatarId;
    }

    if (Object.keys(updates).length === 0) {
      return Response.json({ error: "No account changes were provided." }, { status: 400 });
    }

    const [record] = await getDatabase().update(user).set(updates).where(eq(user.id, currentUser.id)).returning();
    avatarId = "";
    if (updates.avatar && currentUser.avatar) {
      await deleteAsset(currentUser.avatar).catch((error: unknown) => logError("previous_avatar_delete_failed", error));
    }

    return Response.json({
      avatar: record.avatar,
      email: record.email,
      id: record.id,
      name: record.name,
      username: record.username,
    });
  } catch (error) {
    if (avatarId)
      await deleteAsset(avatarId).catch((deleteError: unknown) => logError("unused_avatar_delete_failed", deleteError));
    return authError(error);
  }
}

export const Route = createFileRoute("/api/users/me")({
  server: { handlers: { PATCH, ANY: rejectMethod("OPTIONS", "PATCH") } },
});
