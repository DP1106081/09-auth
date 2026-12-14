import { nextServer } from './api';
import type { Note, NoteTag } from '@/types/note';
import type { User } from '@/types/user';

export interface FetchNotesParams {
  page?: number;
  perPage?: number;
  search?: string;
  tag?: NoteTag;
}

export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

export interface CreateNoteInput {
  title: string;
  content: string;
  tag: NoteTag;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdateMeRequest {
  username: string;
}

export async function fetchNotes(params: FetchNotesParams): Promise<FetchNotesResponse> {
  const { data } = await nextServer.get<FetchNotesResponse>('/notes', {
    params,
  });

  return data;
}

export async function fetchNoteById(id: string): Promise<Note> {
  const { data } = await nextServer.get<Note>(`/notes/${id}`);
  return data;
}

export async function createNote(note: CreateNoteInput): Promise<Note> {
  const { data } = await nextServer.post<Note>('/notes', note);
  return data;
}

export async function deleteNote(id: string): Promise<Note> {
  const { data } = await nextServer.delete<Note>(`/notes/${id}`);
  return data;
}

export async function register(userData: RegisterRequest): Promise<User> {
  const { data } = await nextServer.post<User>('/auth/register', userData);
  return data;
}

export async function login(userData: LoginRequest): Promise<User> {
  const { data } = await nextServer.post<User>('/auth/login', userData);
  return data;
}

export async function logout(): Promise<void> {
  await nextServer.post('/auth/logout');
}

type SessionResponse = User | { success: boolean } | null;

export async function checkSession(): Promise<boolean> {
  const { data } = await nextServer.get<SessionResponse>('/auth/session');

  if (!data) {
    return false;
  }

  return 'success' in data ? data.success : true;
}

export async function getMe(): Promise<User> {
  const { data } = await nextServer.get<User>('/users/me');
  return data;
}

export async function updateMe(userData: UpdateMeRequest): Promise<User> {
  const { data } = await nextServer.patch<User>('/users/me', userData);
  return data;
}
