/**
 * CyberLearn — Point d'entrée de l'application.
 *
 * Gère le routage, les événements et l'orchestration des vues.
 */

import './style.css';
import { MODULES } from './modules/data.js';
import { loadProgress, saveProgress, completeLesson, completeQuiz } from './modules/store.js';
import {
  renderHome,
  renderLessons,
  renderLesson,
  renderQuiz,
  renderQuizResult,
} from './modules/renderer.js';

// ── État de l'application ──

const state = {
  view: 'home',       // home | lessons | lesson | quiz | quiz-result
  moduleId: null,
  lessonIdx: null,
  quizState: null,     // { current, selected, answered, score }
  progress: loadProgress(),
};

// ── Rendu principal ──

function render() {
  const app = document.getElementById('app');
  const isHome = state.view === 'home';

  app.innerHTML = `
    <header class="topbar">
      <div class="topbar-logo" data-action="back-home" tabindex="0" role="button">
        <span class="prompt">$</span> CyberLearn
      </div>
      <nav class="topbar-nav">
        <button data-nav="home" class="${isHome ? 'active' : ''}">Accueil</button>
        <button data-nav="modules" class="${!isHome ? 'active' : ''}">Modules</button>
      </nav>
    </header>
    <main class="main">${renderView()}</main>
  `;

  bindEvents();
}

function renderView() {
  switch (state.view) {
    case 'home':
      return renderHome(state.progress);
    case 'lessons':
      return renderLessons(state.moduleId, state.progress);
    case 'lesson':
      return renderLesson(state.moduleId, state.lessonIdx);
    case 'quiz':
      return renderQuiz(state.moduleId, state.quizState);
    case 'quiz-result':
      return renderQuizResult(state.moduleId, state.quizState);
    default:
      return renderHome(state.progress);
  }
}

// ── Événements ──

function bindEvents() {
  // Navigation top bar
  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.view = 'home';
      state.moduleId = null;
      render();
    });
  });

  // Clic sur un module
  document.querySelectorAll('[data-module]').forEach(el => {
    const handler = () => {
      state.moduleId = el.dataset.module;
      state.view = 'lessons';
      render();
    };
    el.addEventListener('click', handler);
    el.addEventListener('keydown', e => { if (e.key === 'Enter') handler(); });
  });

  // Clic sur une leçon
  document.querySelectorAll('[data-lesson]').forEach(el => {
    const handler = () => {
      state.lessonIdx = parseInt(el.dataset.lesson, 10);
      state.view = 'lesson';
      render();
    };
    el.addEventListener('click', handler);
    el.addEventListener('keydown', e => { if (e.key === 'Enter') handler(); });
  });

  // Options de quiz
  document.querySelectorAll('[data-opt]').forEach(el => {
    const handler = () => {
      if (state.quizState.answered !== null) return;
      state.quizState.selected = parseInt(el.dataset.opt, 10);
      render();
    };
    el.addEventListener('click', handler);
    el.addEventListener('keydown', e => { if (e.key === 'Enter') handler(); });
  });

  // Boutons d'action
  document.querySelectorAll('[data-action]').forEach(el => {
    el.addEventListener('click', () => handleAction(el.dataset.action));
  });
}

function handleAction(action) {
  const mod = MODULES.find(m => m.id === state.moduleId);

  switch (action) {
    case 'back-home':
      state.view = 'home';
      state.moduleId = null;
      break;

    case 'back-lessons':
      state.view = 'lessons';
      break;

    case 'prev-lesson':
      state.lessonIdx--;
      state.view = 'lesson';
      break;

    case 'complete-lesson':
      completeLesson(state.progress, mod.id, state.lessonIdx);
      if (state.lessonIdx < mod.lessons.length - 1) {
        state.lessonIdx++;
        state.view = 'lesson';
      } else {
        state.quizState = { current: 0, selected: null, answered: null, score: 0 };
        state.view = 'quiz';
      }
      break;

    case 'start-quiz':
      state.quizState = { current: 0, selected: null, answered: null, score: 0 };
      state.view = 'quiz';
      break;

    case 'submit-answer':
      if (state.quizState.selected === null) return;
      state.quizState.answered = state.quizState.selected;
      if (state.quizState.answered === mod.quiz[state.quizState.current].answer) {
        state.quizState.score++;
      }
      break;

    case 'next-quiz':
      if (state.quizState.current < mod.quiz.length - 1) {
        state.quizState.current++;
        state.quizState.selected = null;
        state.quizState.answered = null;
        state.view = 'quiz';
      } else {
        // Fin du quiz — vérifier si réussi
        const pct = Math.round((state.quizState.score / mod.quiz.length) * 100);
        if (pct >= 60) {
          completeQuiz(state.progress, mod.id);
        }
        state.view = 'quiz-result';
      }
      break;

    case 'retry-quiz':
      state.quizState = { current: 0, selected: null, answered: null, score: 0 };
      state.view = 'quiz';
      break;
  }

  render();
}

// ── Lancement ──

render();
