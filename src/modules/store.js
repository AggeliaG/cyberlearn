/**
 * CyberLearn — Gestion de l'état et persistance localStorage.
 */

import { MODULES } from './data.js';

const STORAGE_KEY = 'cyberlearn_v1';

/** Charge la progression sauvegardée. */
export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed.progress || {};
    }
  } catch {
    // localStorage indisponible ou corrompu
  }
  return {};
}

/** Sauvegarde la progression. */
export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ progress }));
  } catch {
    // Silencieux — le stockage peut être plein ou désactivé
  }
}

/** Marque une leçon comme terminée. */
export function completeLesson(progress, moduleId, lessonIdx) {
  if (!progress[moduleId]) progress[moduleId] = {};
  progress[moduleId]['l' + lessonIdx] = true;
  saveProgress(progress);
}

/** Marque un quiz comme réussi. */
export function completeQuiz(progress, moduleId) {
  if (!progress[moduleId]) progress[moduleId] = {};
  progress[moduleId].quiz = true;
  saveProgress(progress);
}

/** Calcule la progression d'un module (leçons terminées, quiz réussi, pourcentage). */
export function getModuleProgress(progress, moduleId) {
  const mod = MODULES.find(m => m.id === moduleId);
  if (!mod) return { lessons: 0, quiz: false, pct: 0 };

  const p = progress[moduleId] || {};
  const doneL = mod.lessons.filter((_, i) => p['l' + i]).length;
  const doneQ = !!p.quiz;
  const total = mod.lessons.length + 1;
  const done = doneL + (doneQ ? 1 : 0);

  return {
    lessons: doneL,
    quiz: doneQ,
    pct: Math.round((done / total) * 100),
  };
}

/** Statistiques globales sur tous les modules. */
export function getTotalStats(progress) {
  let totalLessons = 0;
  let doneLessons = 0;
  let totalQuiz = 0;
  let doneQuiz = 0;

  for (const mod of MODULES) {
    totalLessons += mod.lessons.length;
    totalQuiz += 1;
    const p = getModuleProgress(progress, mod.id);
    doneLessons += p.lessons;
    if (p.quiz) doneQuiz += 1;
  }

  const pct = Math.round(
    ((doneLessons + doneQuiz) / (totalLessons + totalQuiz)) * 100,
  );

  return { totalLessons, doneLessons, totalQuiz, doneQuiz, pct };
}
