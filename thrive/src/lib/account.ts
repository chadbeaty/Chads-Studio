"use client";

import { supabase } from "./supabase/client";
import { clearChildrenForJoin } from "./store";
import { currentFamilyId, startSync, stopSync } from "./sync";

/*
  Optional family account. Email + password through Supabase Auth. Signing in is never required: the app works fully
  on one device without it. An account only adds sync between a family's phones (two parents, one plan).
*/

export async function currentEmail(): Promise<string | null> {
  const sb = supabase();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session?.user.email ?? null;
}

export async function signIn(email: string, password: string, mode: "in" | "up"): Promise<string | null> {
  const sb = supabase();
  if (!sb) return "Family accounts aren't switched on yet.";
  const { error } =
    mode === "up"
      ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/family` } })
      : await sb.auth.signInWithPassword({ email, password });
  if (error) return error.message;
  const { data } = await sb.auth.getSession();
  if (!data.session) return "Check your email to confirm, then sign in.";
  await startSync();
  return null;
}

export async function signOut() {
  const sb = supabase();
  stopSync();
  await sb?.auth.signOut();
}

/** Make a one-time invite link for a co-parent. Only a hash of the token is stored on the server. */
export async function createInvite(): Promise<string | null> {
  const sb = supabase();
  if (!sb || !currentFamilyId()) return null;
  const { data, error } = await sb.rpc("create_invite");
  if (error || !data) return null;
  return `${location.origin}/join#${data as string}`;
}

export async function acceptInvite(token: string): Promise<string | null> {
  const sb = supabase();
  if (!sb) return "Family accounts aren't switched on yet.";
  const { error } = await sb.rpc("accept_invite", { invite_token: token });
  if (error) return error.message.includes("invite") ? error.message : "That invite didn't work. Ask for a fresh link.";
  stopSync();
  clearChildrenForJoin();
  await startSync();
  return null;
}

export async function familyMembers(): Promise<{ email: string; role: string }[]> {
  const sb = supabase();
  if (!sb) return [];
  const { data } = await sb.rpc("family_member_emails");
  return (data as { email: string; role: string }[] | null) ?? [];
}

/** Deletes the parent's account. If they were the family's last parent, the family's data goes with it. */
export async function deleteAccount(): Promise<string | null> {
  const sb = supabase();
  if (!sb) return null;
  const { error } = await sb.rpc("delete_my_account");
  if (error) return error.message;
  stopSync();
  await sb.auth.signOut();
  return null;
}
