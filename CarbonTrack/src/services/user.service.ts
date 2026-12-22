import type { UserProfile } from "@/types";
import { request } from "./http";
import { updateStoredUser, updateToken } from "./session";

export async function getProfile(): Promise<UserProfile> {
  const profile = await request<UserProfile>("/api/users/me");
  updateStoredUser({ name: profile.name, avatarUrl: profile.avatarUrl, role: profile.role });
  return profile;
}

export async function updateName(name: string): Promise<UserProfile> {
  const profile = await request<UserProfile>("/api/users/me", { method: "PUT", body: { name } });
  updateStoredUser({ name: profile.name });
  return profile;
}

export async function updateAvatar(avatarUrl: string | null): Promise<UserProfile> {
  const profile = await request<UserProfile>("/api/users/me/avatar", { method: "PUT", body: { avatarUrl } });
  updateStoredUser({ avatarUrl: profile.avatarUrl });
  return profile;
}

export const updateTracking = (yearlyGoalKg: number) =>
  request<UserProfile>("/api/users/me/tracking", { method: "PUT", body: { yearlyGoalKg } });

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const { token } = await request<{ token: string }>("/api/users/me/password", {
    method: "PUT",
    body: { currentPassword, newPassword },
  });
  updateToken(token);
}
