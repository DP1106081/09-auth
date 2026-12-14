import { cookies } from 'next/headers';

import { nextServer } from './api';
import type { FetchNotesParams, FetchNotesResponse } from './clientApi';
import type { Note } from '@/types/note';
import type { User } from '@/types/user';

async function getCookieHeader(): Promise<string> {
  const cookieStore = await cookies();
  return cookieStore.toString();
}

export async function fetchNotes(params: FetchNotesParams): Promise<FetchNotesResponse> {
  const cookie = await getCookieHeader();

  const { data } = await nextServer.get<FetchNotesResponse>('/notes', {
    params,
    headers: {
      Cookie: cookie,
    },
  });

  return data;
}

export async function fetchNoteById(id: string): Promise<Note> {
  const cookie = await getCookieHeader();

  const { data } = await nextServer.get<Note>(`/notes/${id}`, {
    headers: {
      Cookie: cookie,
    },
  });

  return data;
}

type SessionResponse = User | { success: boolean } | null;

export async function checkSession(cookieHeader?: string): Promise<boolean> {
  const cookie = cookieHeader ?? (await getCookieHeader());

  try {
    const { data } = await nextServer.get<SessionResponse>('/auth/session', {
      headers: {
        Cookie: cookie,
      },
    });

    if (!data) {
      return false;
    }

    return 'success' in data ? data.success : true;
  } catch {
    return false;
  }
}

export async function getMe(): Promise<User> {
  const cookie = await getCookieHeader();

  const { data } = await nextServer.get<User>('/users/me', {
    headers: {
      Cookie: cookie,
    },
  });

  return data;
}
