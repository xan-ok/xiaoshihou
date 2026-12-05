export const DELETED_USERNAME = "已注销用户";

export function displayUsername(
  username: string,
  deletedAt: Date | string | null | undefined,
) {
  return deletedAt ? DELETED_USERNAME : username;
}
