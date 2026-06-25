'use server';

import { cookies } from 'next/headers';
import { getDbType, getProfile } from './db';

export interface UserSession {
  id: string;
  username: string;
  role: 'admin' | 'editor' | 'user';
}

// Session retriever (Server Action)
export async function getSession(): Promise<UserSession | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('mlbb_session');
    
    if (sessionCookie && sessionCookie.value) {
      return JSON.parse(decodeURIComponent(sessionCookie.value)) as UserSession;
    }
  } catch (e) {
    console.error("Error reading session cookie", e);
  }
  return null;
}

// Credentials sign-in (Server Action)
export async function loginWithCredentials(username: string, password: string): Promise<UserSession | null> {
  const type = getDbType();
  let session: UserSession | null = null;

  // Mock / Local check
  if (type === 'mock' || type === 'mysql') {
    if (username.toLowerCase() === 'admin' && password === 'admin') {
      session = {
        id: 'admin-uuid-1111-2222-333333333333',
        username: 'SuperAdmin',
        role: 'admin'
      };
    } else if (username.toLowerCase() === 'editor' && password === 'editor') {
      session = {
        id: 'editor-uuid-4444-5555-666666666666',
        username: 'MplEditor',
        role: 'editor'
      };
    }
  } else if (type === 'supabase') {
    // Supabase Auth
    const { supabase } = await import('./db');
    if (supabase) {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: username, // Map email to username for Auth login
        password: password
      });

      if (!authError && authData.user) {
        const profile = await getProfile(authData.user.id);
        if (profile) {
          session = {
            id: profile.id,
            username: profile.username,
            role: profile.role
          };
        }
      }
    }
  }

  if (session) {
    const cookieStore = await cookies();
    cookieStore.set('mlbb_session', encodeURIComponent(JSON.stringify(session)), {
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      httpOnly: false // Accessible by client components
    });
    return session;
  }

  return null;
}

// Logout (Server Action)
export async function logout(): Promise<void> {
  const type = getDbType();
  const cookieStore = await cookies();
  cookieStore.delete('mlbb_session');

  if (type === 'supabase') {
    const { supabase } = await import('./db');
    if (supabase) {
      await supabase.auth.signOut();
    }
  }
}
