/**
 * CyberLearn — Point d'entrée de l'application.
 *
 * Gère le routage, les événements et l'orchestration des vues.
 */

import './style.css';
import { MODULES } from './modules/data.js';
import { loadProgress, completeLesson, completeQuiz } from './modules/store.js';
import {
  renderHome,
  renderModules,
  renderLessons,
  renderLesson,
  renderQuiz,
  renderQuizResult,
} from './modules/renderer.js';

const app = document.getElementById('app');

// ── État de l'application ──

const state = {
  view: 'home',       // home | modules | lessons | lesson | quiz | quiz-result
  moduleId: null,
  lessonIdx: null,
  quizState: null,     // { current, selected, answered, score, orders }
  progress: loadProgress(),
};

// ── Routage ──
//
// #/                         accueil
// #/modules                  tous les modules
// #/modules/<id>             leçons d'un module
// #/modules/<id>/lecon/<n>   leçon n (à partir de 1)
// #/modules/<id>/quiz        quiz

const modulePath = id => `#/modules/${id}`;
const lessonPath = (id, idx) => `${modulePath(id)}/lecon/${idx + 1}`;
const quizPath = id => `${modulePath(id)}/quiz`;

/** Change de page : l'événement hashchange déclenche ensuite le rendu. */
function navigate(path) {
  window.location.hash = path;
}

/** Met l'état à jour d'après l'URL. Une adresse inconnue mène à l'accueil. */
function applyRoute() {
  const [root, moduleId, page, number, ...rest] =
    window.location.hash.replace(/^#\/?/, '').split('/');
  const mod = MODULES.find(m => m.id === moduleId);

  state.view = 'home';
  state.moduleId = null;
  state.lessonIdx = null;
  state.quizState = null;

  if (root !== 'modules' || rest.length) return;

  if (moduleId === undefined) {
    state.view = 'modules';
  } else if (mod && page === undefined) {
    state.view = 'lessons';
    state.moduleId = mod.id;
  } else if (mod && page === 'lecon' && mod.lessons[Number(number) - 1]) {
    state.view = 'lesson';
    state.moduleId = mod.id;
    state.lessonIdx = Number(number) - 1;
  } else if (mod && page === 'quiz' && number === undefined) {
    state.view = 'quiz';
    state.moduleId = mod.id;
    state.quizState = createQuizState(mod);
  }
}

// ── Quiz ──

/** Mélange une copie du tableau (Fisher-Yates). */
function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Nouvelle tentative de quiz. `orders` fixe l'ordre d'affichage des options de
 * chaque question ; les réponses restent identifiées par leur index d'origine.
 */
function createQuizState(mod) {
  return {
    current: 0,
    selected: null,
    answered: null,
    score: 0,
    orders: mod.quiz.map(q => shuffle(q.options.keys())),
  };
}

// ── Rendu principal ──

/** Affiche la vue courante, puis place le focus sur `focusSelector` s'il est fourni. */
function render(focusSelector) {
  const isHome = state.view === 'home';

  app.innerHTML = `
    <header class="topbar">
      <div class="topbar-logo" data-action="back-home" tabindex="0" role="button">
        <span class="prompt">$</span> CyberLearn
      </div>
      <nav class="topbar-nav">
        <button data-action="back-home" class="${isHome ? 'active' : ''}">Accueil</button>
        <button data-action="back-modules" class="${!isHome ? 'active' : ''}">Modules</button>
      </nav>
    </header>
    <main class="main" tabindex="-1">${renderView()}</main>
  `;

  // Le rendu remplace tout le HTML : sans cela, le clavier repartirait du haut.
  if (focusSelector) {
    app.querySelector(focusSelector)?.focus({ preventScroll: true });
  }
}

function renderView() {
  switch (state.view) {
    case 'modules':
      return renderModules(state.progress);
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

function activate(el) {
  const { module, lesson, opt, action } = el.dataset;

  if (module !== undefined) {
    navigate(modulePath(module));
  } else if (lesson !== undefined) {
    navigate(lessonPath(state.moduleId, Number(lesson)));
  } else if (opt !== undefined) {
    if (state.quizState.answered !== null) return;
    state.quizState.selected = Number(opt);
    render(`[data-opt="${opt}"]`);
  } else {
    handleAction(action);
  }
}

const INTERACTIVE = '[data-module], [data-lesson], [data-opt], [data-action]';

function bindEvents() {
  app.addEventListener('click', e => {
    const el = e.target.closest(INTERACTIVE);
    if (el) activate(el);
  });

  // Les vrais <button> gèrent déjà Entrée et Espace ; pas les role="button".
  app.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest(INTERACTIVE);
    if (!el || el.tagName === 'BUTTON') return;
    e.preventDefault();
    if (!e.repeat) activate(el);
  });

  window.addEventListener('hashchange', () => {
    applyRoute();
    render('.main');
    window.scrollTo(0, 0);
  });
}

function handleAction(action) {
  const mod = MODULES.find(m => m.id === state.moduleId);
  const quiz = state.quizState;

  switch (action) {
    case 'back-home':
      navigate('#/');
      break;

    case 'back-modules':
      navigate('#/modules');
      break;

    case 'back-lessons':
      navigate(modulePath(mod.id));
      break;

    case 'prev-lesson':
      navigate(lessonPath(mod.id, state.lessonIdx - 1));
      break;

    case 'complete-lesson':
      completeLesson(state.progress, mod.id, state.lessonIdx);
      navigate(state.lessonIdx < mod.lessons.length - 1
        ? lessonPath(mod.id, state.lessonIdx + 1)
        : quizPath(mod.id));
      break;

    case 'start-quiz':
      navigate(quizPath(mod.id));
      break;

    case 'submit-answer':
      if (quiz.selected === null) return;
      quiz.answered = quiz.selected;
      if (quiz.answered === mod.quiz[quiz.current].answer) quiz.score++;
      render('[data-focus="explanation"]');
      break;

    case 'next-quiz':
      if (quiz.current < mod.quiz.length - 1) {
        quiz.current++;
        quiz.selected = null;
        quiz.answered = null;
        render('[data-focus="question"]');
      } else {
        // Fin du quiz — vérifier si réussi
        const pct = Math.round((quiz.score / mod.quiz.length) * 100);
        if (pct >= 60) {
          completeQuiz(state.progress, mod.id);
        }
        state.view = 'quiz-result';
        render('.main');
      }
      break;

    case 'retry-quiz':
      state.quizState = createQuizState(mod);
      state.view = 'quiz';
      render('[data-focus="question"]');
      break;
  }
}

// ── Lancement ──

bindEvents();
applyRoute();
render();
