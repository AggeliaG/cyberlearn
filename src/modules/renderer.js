/**
 * CyberLearn — Fonctions de rendu HTML pour chaque vue.
 */

import { MODULES } from './data.js';
import { getModuleProgress, getTotalStats } from './store.js';

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Grille des modules, partagée par l'accueil et la page Modules. */
function renderModulesGrid(progress) {
  return `
    <div class="modules-grid">
      ${MODULES.map(m => {
        const p = getModuleProgress(progress, m.id);
        return `
          <div class="module-card" tabindex="0" role="button" data-module="${m.id}">
            <div class="module-icon">${m.icon}</div>
            <h3>${m.title}</h3>
            <p>${m.desc}</p>
            <div class="module-meta">
              <span>${m.lessons.length} leçons + quiz</span>
              <div class="module-progress-bar">
                <div class="module-progress-fill" style="width:${p.pct}%"></div>
              </div>
              <span>${p.pct}%</span>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

/** Page Modules : la grille seule. */
export function renderModules(progress) {
  return `
    <div class="view-header">
      <h2>Tous les modules</h2>
    </div>

    ${renderModulesGrid(progress)}`;
}

/** Page d'accueil : présentation, statistiques et modules. */
export function renderHome(progress) {
  const stats = getTotalStats(progress);

  return `
    <div class="hero">
      <h1>Apprenez la <span>cybersécurité</span></h1>
      <p>Des modules interactifs pour maîtriser les fondamentaux de la sécurité informatique, du réseau à l'ingénierie sociale.</p>
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <div class="num">${stats.doneLessons}/${stats.totalLessons}</div>
        <div class="label">Leçons</div>
      </div>
      <div class="stat-card">
        <div class="num">${stats.doneQuiz}/${stats.totalQuiz}</div>
        <div class="label">Quiz réussis</div>
      </div>
      <div class="stat-card">
        <div class="num">${stats.pct}%</div>
        <div class="label">Progression</div>
      </div>
    </div>

    ${renderModulesGrid(progress)}`;
}

/** Liste des leçons d'un module. */
export function renderLessons(moduleId, progress) {
  const mod = MODULES.find(m => m.id === moduleId);
  if (!mod) return '';

  const p = progress[mod.id] || {};

  return `
    <div class="view-header">
      <button class="back-btn" data-action="back-modules" aria-label="Retour">←</button>
      <h2>${mod.icon} ${mod.title}</h2>
    </div>

    <div class="lesson-list">
      ${mod.lessons.map((l, i) => `
        <div class="lesson-item" tabindex="0" role="button" data-lesson="${i}">
          <span class="lesson-num">${String(i + 1).padStart(2, '0')}</span>
          <h4>${l.title}</h4>
          <div class="lesson-status ${p['l' + i] ? 'done' : ''}">
            ${p['l' + i] ? '✓' : ''}
          </div>
        </div>`).join('')}

      <div class="lesson-item" tabindex="0" role="button" data-action="start-quiz"
           style="border-color: ${p.quiz ? 'var(--success)' : 'var(--accent-dim)'}">
        <span class="lesson-num" style="color: var(--accent);">★</span>
        <h4>Quiz — Testez vos connaissances</h4>
        <div class="lesson-status ${p.quiz ? 'done' : ''}">
          ${p.quiz ? '✓' : ''}
        </div>
      </div>
    </div>`;
}

/** Contenu d'une leçon. */
export function renderLesson(moduleId, lessonIdx) {
  const mod = MODULES.find(m => m.id === moduleId);
  if (!mod) return '';

  const lesson = mod.lessons[lessonIdx];
  if (!lesson) return '';

  const isLast = lessonIdx === mod.lessons.length - 1;

  return `
    <div class="view-header">
      <button class="back-btn" data-action="back-lessons" aria-label="Retour">←</button>
      <h2>${lesson.title}</h2>
    </div>

    <div class="lesson-content">
      ${lesson.sections.map(s => `
        <div class="section">
          <h4>${s.heading}</h4>
          ${s.text ? `<p>${s.text}</p>` : ''}
          ${s.code ? `<div class="code-block">${escapeHtml(s.code)}</div>` : ''}
          ${s.list ? `<ul>${s.list.map(li => `<li>${li}</li>`).join('')}</ul>` : ''}
        </div>`).join('')}

      <div class="lesson-nav">
        ${lessonIdx > 0
          ? `<button class="btn btn-secondary" data-action="prev-lesson">← Précédent</button>`
          : ''}
        <button class="btn btn-primary" data-action="complete-lesson">
          ${isLast ? 'Terminer → Quiz' : 'Suivant →'}
        </button>
      </div>
    </div>`;
}

/** Vue quiz — une question à la fois. */
export function renderQuiz(moduleId, quizState) {
  const mod = MODULES.find(m => m.id === moduleId);
  if (!mod) return '';

  const q = mod.quiz[quizState.current];
  const answered = quizState.answered !== null;
  const letters = ['A', 'B', 'C', 'D'];

  return `
    <div class="view-header">
      <button class="back-btn" data-action="back-lessons" aria-label="Retour">←</button>
      <h2>Quiz — ${mod.title}</h2>
    </div>

    <div class="quiz-container">
      <div class="quiz-header">
        <div class="quiz-progress">
          Question ${quizState.current + 1} / ${mod.quiz.length}
        </div>
      </div>

      <div class="quiz-question">
        <p data-focus="question" tabindex="-1">${q.q}</p>

        <div class="quiz-options">
          ${quizState.orders[quizState.current].map((i, position) => {
            let cls = 'quiz-option';
            if (answered) {
              if (i === q.answer) cls += ' correct';
              else if (i === quizState.answered) cls += ' wrong';
            } else if (i === quizState.selected) {
              cls += ' selected';
            }
            return `
              <div class="${cls}" tabindex="0" role="button" data-opt="${i}">
                <span class="letter">${letters[position]}</span>
                <span>${q.options[i]}</span>
              </div>`;
          }).join('')}
        </div>

        ${answered ? `
          <div class="quiz-explanation" data-focus="explanation" tabindex="-1">
            <strong>${quizState.answered === q.answer ? '✓ Correct !' : '✗ Incorrect.'}</strong>
            ${q.explanation}
          </div>
          <div class="lesson-nav" style="border: none; padding-top: 16px;">
            <button class="btn btn-primary" data-action="next-quiz">
              ${quizState.current < mod.quiz.length - 1
                ? 'Question suivante →'
                : 'Voir les résultats →'}
            </button>
          </div>` : `
          <div class="lesson-nav" style="border: none; padding-top: 16px;">
            <button class="btn btn-primary" data-action="submit-answer"
              ${quizState.selected === null ? 'disabled' : ''}>
              Valider
            </button>
          </div>`}
      </div>
    </div>`;
}

/** Résultats du quiz. */
export function renderQuizResult(moduleId, quizState) {
  const mod = MODULES.find(m => m.id === moduleId);
  if (!mod) return '';

  const pct = Math.round((quizState.score / mod.quiz.length) * 100);
  const passed = pct >= 60;
  const cls = pct >= 80 ? 'good' : pct >= 60 ? 'ok' : 'bad';

  return `
    <div class="view-header">
      <button class="back-btn" data-action="back-lessons" aria-label="Retour">←</button>
      <h2>Résultats — ${mod.title}</h2>
    </div>

    <div class="quiz-result">
      <div class="score ${cls}">${quizState.score}/${mod.quiz.length}</div>
      <p>${passed
        ? 'Bravo, module validé !'
        : 'Continuez à réviser, vous y êtes presque !'} (${pct}%)</p>
      <div class="actions">
        ${!passed
          ? `<button class="btn btn-primary" data-action="retry-quiz">Réessayer</button>`
          : ''}
        <button class="btn btn-secondary" data-action="back-lessons">Retour aux leçons</button>
        <button class="btn btn-secondary" data-action="back-modules">Tous les modules</button>
      </div>
    </div>`;
}
