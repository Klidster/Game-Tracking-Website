import { supabase } from "./supabase";

// SIGN IN

export async function signIn(
  email: string,
  password: string
) {
  return supabase.auth.signInWithPassword({
    email,
    password
  });
}

// SIGN UP

export async function signUp(
  email: string,
  password: string
) {
  return supabase.auth.signUp({
    email,
    password,

    options: {
      emailRedirectTo:
        `${window.location.origin}/dashboard`
    }
  });
}

// SIGN OUT

export async function signOut() {
  return supabase.auth.signOut();
}

// GET CURRENT USER

export async function getCurrentUser() {
  return supabase.auth.getUser();
}

// GET CURRENT SESSION

export async function getSession() {
  return supabase.auth.getSession();
}