import { API, apiFetch, readJson } from "./client";
import type {
  DueReviewList,
  RoleplayResponse,
  ServiceStandard,
  StandardList,
  TrainingLesson,
  TrainingLessons,
  TrainingQuiz,
} from "../api-types.gen";

export async function getTrainingLessons(): Promise<TrainingLessons> {
  const res = await apiFetch(`${API}/training/lessons`, { cache: "no-store" });
  return readJson(res);
}

export async function draftTrainingLesson(position: string): Promise<TrainingLesson> {
  const res = await apiFetch(`${API}/training/lessons/draft`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ position }),
  });
  return readJson(res);
}

export async function approveLesson(lessonId: string): Promise<TrainingLesson> {
  const res = await apiFetch(`${API}/training/lessons/${lessonId}/approve`, {
    method: "POST",
  });
  return readJson(res);
}

export async function editLesson(lessonId: string, patch: { title?: string; body?: string; position?: string }): Promise<TrainingLesson> {
  const res = await apiFetch(`${API}/training/lessons/${lessonId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  return readJson(res);
}

export async function getQuiz(quizId: string): Promise<TrainingQuiz> {
  const res = await apiFetch(`${API}/training/quizzes/${quizId}`, { cache: "no-store" });
  return readJson(res);
}

export async function submitQuizAttempt(quizId: string, answers: number[]): Promise<TrainingQuiz> {
  const res = await apiFetch(`${API}/training/quizzes/${quizId}/attempts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers }),
  });
  return readJson(res);
}

export async function getDueReviews(): Promise<DueReviewList> {
  const res = await apiFetch(`${API}/training/reviews/due`, { cache: "no-store" });
  return readJson(res);
}

export async function startRoleplay(persona: string, dish = ""): Promise<RoleplayResponse> {
  const res = await apiFetch(`${API}/training/roleplay`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ persona, dish }),
  });
  return readJson(res);
}

export async function replyRoleplay(sessionId: string, text: string): Promise<RoleplayResponse> {
  const res = await apiFetch(`${API}/training/roleplay/${sessionId}/reply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  return readJson(res);
}

export async function scoreRoleplay(sessionId: string): Promise<RoleplayResponse> {
  const res = await apiFetch(`${API}/training/roleplay/${sessionId}/score`, {
    method: "POST",
  });
  return readJson(res);
}

export async function getStandards(): Promise<StandardList> {
  const res = await apiFetch(`${API}/training/standards`, { cache: "no-store" });
  return readJson(res);
}

export async function saveStandard(standard: { slug: string; title: string; body: string; topic?: string }): Promise<ServiceStandard> {
  const res = await apiFetch(`${API}/training/standards`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(standard),
  });
  return readJson(res);
}

export async function resetStandard(slug: string): Promise<ServiceStandard> {
  const res = await apiFetch(`${API}/training/standards/${slug}/reset`, {
    method: "POST",
  });
  return readJson(res);
}
