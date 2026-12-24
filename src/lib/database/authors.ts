import { user } from "#/lib/database/schema";

/** What everyone may see of a person, so never their email. */
export const authorFields = { avatar: user.avatar, id: user.id, name: user.name, username: user.username };

type Author = { [Field in keyof typeof authorFields]: string };

/** Nests the author of a record where clients read it. */
export function withAuthor<T extends object>(record: T, { avatar, id, name, username }: Author) {
  return { ...record, expand: { author: { avatar, id, name, username } } };
}
