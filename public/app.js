import { createAutosync, openDesk } from './runtime/client.js';
import { seeds } from './sample-dossiers.js';

const sections = ['Overview', 'Plan', 'Evidence', 'Synthesis', 'Discussion'];
const stages = {
  requested: 'Requested',
  scoping: 'Scoping',
  researching: 'Investigating',
  needs_input: 'Needs input',
  in_review: 'In review',
  revising: 'Revising',
  complete: 'Complete'
};
const messages = {
  requested: 'Your question is recorded. Dot can add an investigation plan from the connected desk.',
  scoping: 'The question and scope are being defined.',
  researching: 'The evidence is being collected. Follow each branch in the plan.',
  needs_input: 'A clarification is needed. Check the discussion for the open question.',
  in_review: 'The draft is open for review.',
  revising: 'A revision has been requested. The current evidence remains available.',
  complete: 'The investigation is complete.'
};

const byId = (id) => document.getElementById(id);
const deskView = byId('desk');
const dossierStrip = byId('dossier-strip');
const chapterStrip = byId('chapter-strip');
const tabList = byId('tab-list');
const chapterNav = tabList.parentElement;
const editor = byId('editor');
const editorForm = byId('edit-form');
const startButtons = [byId('new-question'), byId('empty-new')];
const previous = byId('previous-dossier');
const next = byId('next-dossier');
const connection = byId('connection');
const views = byId('desk-controls');
const readControls = byId('read-controls');
const inboxButton = byId('inbox-view');
const historyButton = byId('history-view');
const markButton = byId('mark-read');
const readError = byId('read-error');
const questionFields = {
  title: 'Title',
  question: 'Research question',
  context: 'Context or constraints (optional)'
};
const syncMessages = {
  saved: 'Up to date.',
  pending: 'Changes pending…',
  saving: 'Saving changes…',
  invalid: 'Enter a title and a question.',
  error: 'Could not confirm your changes. Retry sync to check.',
  conflict: 'This question changed elsewhere. Review the current version below.',
  deleted: 'This question was removed elsewhere.'
};

const drafts = new Map();
const text = (value) => ['string', 'number'].includes(typeof value) ? String(value) : '';
const esc = (value) => text(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const array = (value) => Array.isArray(value) ? value : [];
const records = (value) => array(value).filter((entry) => entry && typeof entry === 'object' && !Array.isArray(entry));
const status = (item) => Object.hasOwn(stages, text(item.status)) ? stages[item.status] : stages.requested;
const sectionIndex = (label) => sections.indexOf(label);
const shortDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const isRead = (item) => item.read === true;

let desk;
let items = [];
let visibleItems = [];
let history = false;
let lastReadInInbox;
let selectedId = rememberedDossier();
let activeSection = 0;
let activeSource = '';
let editorState;
let receiving = true;
let commentPending = false;
let readPending = false;

function rememberedDossier(id) {
  try {
    if (id) localStorage.setItem('research-desk.latest', id);
    return localStorage.getItem('research-desk.latest');
  } catch {
    return null;
  }
}

function selected() {
  return visibleItems.find((item) => item.id === selectedId);
}

function dateMarkup(value) {
  const date = new Date(text(value));
  return value && Number.isFinite(date.getTime()) ? `<time datetime="${esc(date.toISOString())}">${esc(shortDate.format(date))}</time>` : '';
}

function metric(count, singular) {
  const plural = singular === 'branch' ? 'branches' : singular + 's';
  return `${count} ${count === 1 ? singular : plural}`;
}

function group(title, content) {
  return content ? `<div class="panel-group"><h2>${esc(title)}</h2>${content}</div>` : '';
}

function list(values) {
  const entries = array(values).map(text).filter(Boolean);
  return entries.length ? `<ul>${entries.map((entry) => `<li>${esc(entry)}</li>`).join('')}</ul>` : '';
}

function detail(label, value) {
  return value ? `<p><span class="detail-label">${esc(label)}</span>${esc(value)}</p>` : '';
}

function chapterLink(label, destination) {
  return `<button class="link-button" type="button" data-section="${sectionIndex(destination)}">${esc(label)}</button>`;
}

function referenceLinks(item, sourceIds) {
  const allSources = records(item.sources);
  const entries = array(sourceIds).map((id) => allSources.find((source) => source.id === id)).filter(Boolean);
  if (!entries.length) return '';
  return `<div class="source-links" aria-label="Cited sources">${entries.map((source) => (
    `<button class="link-button" type="button" data-source="${esc(source.id)}">${esc(text(source.publisher).split(' · ')[0] || source.title)}</button>`
  )).join('')}</div>`;
}

function sourceAddress(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

function overview(item) {
  const counts = [
    ['Evidence', metric(records(item.sources).length, 'source')],
    ['Plan', metric(records(item.branches).length, 'branch')]
  ];
  const date = dateMarkup(item.updatedAt);
  return `
    <h1 class="overview-title">${esc(item.title)}</h1>
    <p class="lede">${esc(item.question || item.title)}</p>
    <div class="divider">
      <p>${esc(item.summary || messages[item.status] || messages.requested)}</p>
      ${item.context ? `<p class="context">${esc(item.context)}</p>` : ''}
    </div>
    ${item.conclusion ? `<div class="conclusion"><h2>${item.status === 'complete' ? 'Conclusion' : 'Working conclusion'}</h2><p>${esc(item.conclusion)}</p></div>` : ''}
    <dl class="facts">
      ${counts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}
      ${item.example || date ? `<div><dt>${item.example ? 'Example' : 'Updated'}</dt><dd>${item.example ? 'Fictional case' : date}</dd></div>` : ''}
    </dl>
    <div class="chapter-footer">
      ${records(item.sources).length ? chapterLink('See evidence →', 'Evidence') : chapterLink('See the plan →', 'Plan')}
      <button class="link-button" type="button" data-edit="edit">Edit question</button>
    </div>`;
}

function plan(item) {
  const branches = records(item.branches).map((branch) => `
    <div class="entry">
      <p class="meta">${esc(status(branch))}</p>
      <h3>${esc(branch.title)}</h3>
      ${branch.question ? `<p>${esc(branch.question)}</p>` : ''}
      ${detail('Method', branch.method)}
      ${detail('Result', branch.result)}
      ${referenceLinks(item, branch.sourceIds)}
    </div>`).join('');
  const milestones = records(item.activity).map((entry) => `
    <div class="entry">
      ${entry.when ? `<p class="meta">${dateMarkup(entry.when)}</p>` : ''}
      <h3>${esc(entry.title)}</h3>
      ${entry.detail ? `<p>${esc(entry.detail)}</p>` : ''}
    </div>`).join('');
  return `
    <h1 class="chapter-title">Plan</h1>
    <p class="lede">${esc(item.plan || 'The investigation plan will appear here when Dot adds it.')}</p>
    ${group('Investigation branches', branches)}
    ${group('Progress', milestones)}
    <div class="chapter-footer">${chapterLink('See evidence →', 'Evidence')}</div>`;
}

function evidence(item) {
  const entries = records(item.sources).map((source) => {
    const address = sourceAddress(source.url);
    const attribution = [source.publisher, source.date].map(text).filter(Boolean).join(' · ');
    return `
      <article class="entry source" data-evidence-id="${esc(source.id)}" tabindex="-1">
        ${source.perspective ? `<p class="meta">${esc(source.perspective)}</p>` : ''}
        <h3>${address ? `<a href="${esc(address)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a>` : esc(source.title)}</h3>
        ${attribution ? `<p class="meta">${esc(attribution)}</p>` : ''}
        ${detail('Evidence', source.evidence)}
        ${detail('Limits', source.caveat)}
      </article>`;
  }).join('');
  return `
    <h1 class="chapter-title">Evidence</h1>
    <p class="lede">${entries ? 'The sources used in this investigation and what each can support.' : 'No sources have been added yet.'}</p>
    ${group('Sources', entries)}
    <div class="chapter-footer">${chapterLink('Read the synthesis →', 'Synthesis')}</div>`;
}

function synthesis(item) {
  const findings = records(item.findings).map((finding) => `
    <div class="entry">
      ${finding.confidence ? `<p class="meta">${esc(finding.confidence)}</p>` : ''}
      <h3>${esc(finding.title)}</h3>
      <p>${esc(finding.body)}</p>
      ${referenceLinks(item, finding.sourceIds)}
    </div>`).join('');
  const followups = records(item.followups).map((followup) => `
    <div class="entry">
      <h3>${esc(followup.title)}</h3>
      <p>${esc(followup.body)}</p>
    </div>`).join('');
  return `
    <h1 class="chapter-title">Synthesis</h1>
    <p class="lede">${esc(item.conclusion || 'Findings, uncertainties and next steps will appear here as the research develops.')}</p>
    ${group('Findings', findings)}
    ${group('Tradeoffs', list(item.tradeoffs))}
    ${group('Limitations', list(item.limitations))}
    ${group('Next steps', followups)}
    <div class="chapter-footer">${chapterLink('Discuss this dossier →', 'Discussion')}</div>`;
}

function discussion(item) {
  const requests = records(item.revisionRequests).map((request) => `
    <div class="entry">
      <p class="meta">${[request.status === 'resolved' ? 'Resolved' : 'Open', dateMarkup(request.requestedAt)].filter(Boolean).join(' · ')}</p>
      <p class="comment-text">${esc(request.text)}</p>
      ${detail('Response', request.response)}
    </div>`).join('');
  const makeComment = (comment) => `
    <div class="entry">
      <p class="meta"><span class="comment-role">${comment.actor === 'dot' ? 'Dot' : 'Guest'}</span>${dateMarkup(comment.createdAt)}</p>
      <p class="comment-text">${esc(comment.text)}</p>
    </div>`;
  const comments = records(item.comments).map(makeComment).join('');
  const example = records(item.exampleDiscussion).map(makeComment).join('');
  return `
    <h1 class="chapter-title">Discussion</h1>
    <div class="actions">
      <button class="secondary" type="button" data-edit="revision">Request revision</button>
      <button class="secondary" type="button" data-edit="edit">Edit question</button>
      <button class="secondary" type="button" data-edit="remove">Remove investigation</button>
    </div>
    ${group('Revision requests', requests)}
    ${group('Example exchange', example)}
    ${group('Comments', comments || '<p>No comments yet.</p>')}
    <form id="comment-form" class="comment-form">
      <label for="comment-text">Add a comment or clarify the brief</label>
      <textarea id="comment-text" name="text" rows="3" maxlength="2000" required>${esc(drafts.get(item.id))}</textarea>
      <p class="error" id="comment-error" role="alert" hidden></p>
      <button type="submit" class="primary" ${commentPending ? 'disabled' : ''}>Post comment</button>
    </form>
    <nav class="chapter-footer discussion-footer" aria-label="After discussion">
      ${chapterLink('Back to Overview', 'Overview')}
    </nav>`;
}

const renderChapter = [overview, plan, evidence, synthesis, discussion];

tabList.innerHTML = sections.map((label, index) => (
  `<button class="tab" id="tab-${index}" type="button" role="tab" aria-controls="section-${index}" data-section="${index}">${label}</button>`
)).join('');

const observeChapter = new ResizeObserver(() => fitChapter());

function fitChapter() {
  const active = chapterStrip.children[activeSection];
  chapterStrip.style.height = active ? `${Math.ceil(active.getBoundingClientRect().height)}px` : '';
}

function alignStrip(strip, index) {
  strip.scrollTo({ left: index * strip.clientWidth, top: 0, behavior: 'instant' });
}

function updateSectionState() {
  deskView.dataset.section = sections[activeSection].toLowerCase();
  Array.from(tabList.children).forEach((button, index) => {
    button.setAttribute('aria-selected', String(index === activeSection));
    button.tabIndex = index === activeSection ? 0 : -1;
  });
  Array.from(chapterStrip.children).forEach((panel, index) => {
    panel.inert = index !== activeSection;
    panel.setAttribute('aria-hidden', String(panel.inert));
  });
  observeChapter.disconnect();
  const active = chapterStrip.children[activeSection];
  if (active) observeChapter.observe(active);
  fitChapter();
}

function revealNavigation() {
  if (deskView.getBoundingClientRect().top < 0) deskView.scrollIntoView({ block: 'start' });
}

function jumpToSection(index, returnToNav = false) {
  if (!Number.isInteger(index) || index < 0 || index >= sections.length) return;
  activeSection = index;
  activeSource = '';
  updateSectionState();
  alignStrip(chapterStrip, activeSection);
  if (returnToNav) {
    tabList.children[index].focus({ preventScroll: true });
    revealNavigation();
  }
}

function jumpToSource(id) {
  jumpToSection(sectionIndex('Evidence'));
  const match = Array.from(chapterStrip.querySelectorAll('[data-evidence-id]')).find((source) => (
    source.dataset.evidenceId === id
  ));
  if (match) {
    activeSource = id;
    const clearance = chapterNav.offsetHeight + 8;
    window.scrollTo({ top: window.scrollY + match.getBoundingClientRect().top - clearance, behavior: 'instant' });
    match.focus({ preventScroll: true });
  }
}

function render() {
  const item = selected();
  deskView.hidden = !item;
  byId('empty').hidden = Boolean(item) || receiving;
  connection.hidden = !receiving;
  views.hidden = receiving;
  readControls.hidden = !item;
  inboxButton.setAttribute('aria-pressed', String(!history));
  historyButton.setAttribute('aria-pressed', String(history));
  byId('empty-title').textContent = items.length ? 'Inbox is clear.' : 'Start with a question.';
  byId('empty-description').textContent = items.length
    ? 'Open History to revisit your investigations.'
    : 'Give Dot the decision you want to make and the context it needs to investigate.';
  if (!item) return;

  const sameDossier = deskView.dataset.dossierId === item.id;
  deskView.dataset.dossierId = item.id;
  const read = isRead(item);
  byId('read-status').textContent = read ? 'Read' : 'Unread';
  markButton.textContent = read ? 'Mark as unread' : 'Mark as read';
  const previousComment = sameDossier && document.activeElement?.id === 'comment-text' ? document.activeElement : null;
  const previousSelection = previousComment ? [previousComment.selectionStart, previousComment.selectionEnd] : null;
  const itemIndex = visibleItems.indexOf(item);
  const mobileFocus = document.activeElement?.dataset.evidenceId;
  const stripLabels = visibleItems.map((entry, index) => `
    <div class="dossier-label" ${entry.id === selectedId ? '' : 'inert aria-hidden="true"'}>
      <span class="dossier-name">${esc(entry.title)}</span>
      <span class="dossier-status">${esc(status(entry))}<span class="position">${index + 1} of ${visibleItems.length}</span></span>
    </div>`).join('');

  dossierStrip.innerHTML = stripLabels;
  previous.disabled = false;
  next.disabled = false;
  previous.hidden = visibleItems.length < 2;
  next.hidden = visibleItems.length < 2;

  chapterStrip.innerHTML = renderChapter.map((makeChapter, index) => (
    `<section class="chapter" id="section-${index}" role="tabpanel" aria-labelledby="tab-${index}" tabindex="0">
      <div class="reading">${makeChapter(item)}</div>
    </section>`
  )).join('');
  alignStrip(dossierStrip, itemIndex);
  updateSectionState();
  alignStrip(chapterStrip, activeSection);

  if (previousSelection) {
    const field = byId('comment-text');
    field.focus({ preventScroll: true });
    field.setSelectionRange(...previousSelection);
  } else if (mobileFocus && mobileFocus === activeSource) {
    const source = Array.from(chapterStrip.querySelectorAll('[data-evidence-id]')).find((entry) => (
      entry.dataset.evidenceId === mobileFocus
    ));
    source?.focus({ preventScroll: true });
  }
}

function setItems(updated, viewChanged = false) {
  const sameContents = JSON.stringify(items) === JSON.stringify(updated);
  const oldIndex = visibleItems.findIndex((item) => item.id === selectedId);
  const focusedInDossier = deskView.contains(document.activeElement) || document.activeElement === markButton;
  items = updated;
  if (editorState?.autosync) editorState.autosync.observe(items.find((item) => item.id === editorState.item.id));
  visibleItems = history ? items : items.filter((item) => !isRead(item));
  if (!selected()) {
    const nearby = oldIndex < 0 ? undefined : visibleItems[Math.min(oldIndex, visibleItems.length - 1)];
    selectedId = nearby?.id ?? visibleItems.find((item) => item.id === seeds[0].id)?.id ?? visibleItems[0]?.id;
    activeSection = 0;
    activeSource = '';
    render();
    if (focusedInDossier) (selected() ? dossierStrip : historyButton).focus({ preventScroll: true });
  } else if (!sameContents || viewChanged) {
    render();
  }
}

function showHistory(show) {
  if (history === show) return;
  history = show;
  if (history && items.some((item) => item.id === lastReadInInbox)) {
    selectedId = lastReadInInbox;
    lastReadInInbox = undefined;
    activeSection = 0;
    activeSource = '';
  }
  setItems(items, true);
}

function selectIndex(index) {
  const item = visibleItems[index];
  if (!item || item.id === selectedId) return;
  selectedId = item.id;
  rememberedDossier(selectedId);
  activeSection = 0;
  activeSource = '';
  render();
  revealNavigation();
  announce(`${item.title}, ${status(item)}`);
}

function advanceDossier(step) {
  const index = visibleItems.findIndex((item) => item.id === selectedId);
  if (visibleItems.length) selectIndex((index + step + visibleItems.length) % visibleItems.length);
}

function announce(message) {
  byId('announcement').textContent = message;
}

function settleStrip(strip, setIndex) {
  let timer;
  strip.addEventListener('scroll', () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (strip.clientWidth) setIndex(Math.round(strip.scrollLeft / strip.clientWidth));
    }, 100);
  }, { passive: true });
}

settleStrip(dossierStrip, selectIndex);
settleStrip(chapterStrip, (index) => {
  if (index === activeSection || !sections[index]) return;
  activeSection = index;
  activeSource = '';
  updateSectionState();
  revealNavigation();
  announce(sections[index]);
});

window.addEventListener('resize', () => {
  alignStrip(chapterStrip, activeSection);
  alignStrip(dossierStrip, visibleItems.findIndex((item) => item.id === selectedId));
  fitChapter();
});
inboxButton.addEventListener('click', () => showHistory(false));
historyButton.addEventListener('click', () => showHistory(true));
previous.addEventListener('click', () => advanceDossier(-1));
next.addEventListener('click', () => advanceDossier(1));
dossierStrip.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  advanceDossier(event.key === 'ArrowLeft' ? -1 : 1);
});
tabList.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const movement = {
    ArrowLeft: (activeSection + sections.length - 1) % sections.length,
    ArrowRight: (activeSection + 1) % sections.length,
    Home: 0,
    End: sections.length - 1
  }[event.key];
  if (movement === undefined) return;
  event.preventDefault();
  jumpToSection(movement, true);
});

function field(id, label, value, max, multiline = false, required = true) {
  const attributes = `id="${id}" name="${id}" maxlength="${max}" ${required ? 'required' : ''}`;
  const control = multiline
    ? `<textarea ${attributes} rows="3">${esc(value)}</textarea>`
    : `<input ${attributes} value="${esc(value)}">`;
  return `<div class="field"><label for="${id}">${label}</label>${control}</div>`;
}

function renderQuestionSync(state) {
  const { status, item, authoritative, conflicts, dirty } = state;
  const feedback = byId('question-sync-status');
  const previous = editorState.syncStatus;
  if (status !== previous) {
    feedback.textContent = status === 'saved' && previous === 'saving' ? 'Changes saved.' : syncMessages[status];
    if (status === 'deleted' && dirty.length) feedback.textContent += ' Pending changes could not sync.';
    editorState.syncStatus = status;
  }
  feedback.classList.toggle('error', ['invalid', 'error', 'conflict', 'deleted'].includes(status));

  for (const name of Object.keys(questionFields)) {
    const input = byId(name);
    const value = text(item[name]);
    if (input.value.trim() !== value) input.value = value;
    input.readOnly = status === 'deleted';
    if (input.required && !value && dirty.includes(name)) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  const current = byId('question-current');
  current.hidden = status !== 'conflict';
  current.innerHTML = conflicts.map((name) => (
    `<dt>Current ${esc(questionFields[name].toLowerCase())}</dt><dd>${esc(authoritative[name]) || '(empty)'}</dd>`
  )).join('');
  byId('retry-question').hidden = status !== 'error';
  byId('keep-question').hidden = status !== 'conflict';
  byId('discard-question').hidden = status !== 'conflict';
  byId('discard-question-draft').hidden = !['invalid', 'error'].includes(status);
}

function openEditor(mode) {
  const item = mode === 'new' ? {} : selected();
  if (!item || !desk || editor.open) return;
  editorState = { mode, item, opener: document.activeElement };
  const copy = {
    new: ['New question', 'Save question'],
    edit: ['Edit question', ''],
    revision: ['Request revision', 'Send request'],
    remove: ['Remove investigation', 'Remove']
  }[mode];
  byId('editor-title').textContent = copy[0];
  byId('submit-edit').textContent = copy[1];
  const editing = mode === 'edit';
  byId('submit-edit').hidden = editing;
  byId('dismiss-edit').textContent = editing ? 'Done' : 'Cancel';
  byId('question-sync').hidden = !editing;
  byId('editor-error').hidden = true;

  const questions = field('title', questionFields.title, item.title, 100)
    + field('question', questionFields.question, item.question, 500, true)
    + field('context', questionFields.context, item.context, 2400, true, false);
  const contents = {
    new: questions,
    edit: questions,
    revision: field('revision-text', 'What should Dot revisit?', '', 1500, true),
    remove: `<p>Remove “${esc(item.title)}” and its discussion from this desk?</p>`
  };
  byId('editor-fields').innerHTML = contents[mode];
  if (editing) {
    editorState.autosync = createAutosync({ desk, item, onState: renderQuestionSync });
    renderQuestionSync(editorState.autosync.state);
  }
  editor.showModal();
  (editor.querySelector('input, textarea') || byId('dismiss-edit')).focus();
}

async function closeEditor() {
  const state = editorState;
  if (!state || byId('submit-edit').disabled || state.closing) return;
  const { autosync } = state;
  state.closing = true;
  try {
    const canClose = !autosync || autosync.state.status === 'deleted' || await autosync.flush();
    if (canClose && state === editorState) finishEditor();
  } finally {
    state.closing = false;
  }
}

function finishEditor() {
  const { autosync, opener } = editorState;
  autosync?.close();
  editorState = undefined;
  editor.close();
  if (opener?.isConnected) opener.focus({ preventScroll: true });
  else if (selected()) tabList.children[activeSection]?.focus({ preventScroll: true });
  else byId('new-question').focus({ preventScroll: true });
}

editor.addEventListener('cancel', (event) => {
  event.preventDefault();
  void closeEditor();
});

for (const button of startButtons) button.addEventListener('click', () => openEditor('new'));
for (const id of ['cancel-edit', 'dismiss-edit']) byId(id).addEventListener('click', closeEditor);
byId('retry-question').addEventListener('click', () => void editorState.autosync.retry());
byId('keep-question').addEventListener('click', () => void editorState.autosync.resolve('keep'));
byId('discard-question').addEventListener('click', () => void editorState.autosync.resolve('discard'));
byId('discard-question-draft').addEventListener('click', finishEditor);

function editQuestionField(event) {
  const autosync = editorState?.autosync;
  const input = event.target;
  if (!autosync || event.isComposing || !Object.hasOwn(questionFields, input.name)) return;
  const value = input.value.trim();
  autosync.set(input.name, value, { valid: !input.required || Boolean(value) });
}

editorForm.addEventListener('input', editQuestionField);
editorForm.addEventListener('compositionend', editQuestionField);

document.addEventListener('visibilitychange', () => {
  const autosync = editorState?.autosync;
  if (document.hidden && autosync?.state.status === 'pending') void autosync.flush();
});

deskView.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.section !== undefined) jumpToSection(Number(button.dataset.section), true);
  if (button.dataset.source !== undefined) jumpToSource(button.dataset.source);
  if (button.dataset.edit) openEditor(button.dataset.edit);
});

function errorMessage(error) {
  return typeof error.message === 'string' && error.message ? error.message : 'The desk could not save this change. Try again.';
}

markButton.addEventListener('click', async () => {
  const item = selected();
  if (readPending || !item || !desk) return;

  const read = !isRead(item);
  const fromInbox = !history;
  readPending = true;
  markButton.setAttribute('aria-disabled', 'true');
  readError.hidden = true;
  try {
    await desk.update(item.id, { read }, item.version);
    setItems(desk.items);
    if (read && fromInbox) lastReadInInbox = item.id;
    announce(`Marked “${item.title}” as ${read ? 'read. Open History to revisit it.' : 'unread.'}`);
  } catch (failure) {
    readError.textContent = `Could not change the read status. ${errorMessage(failure)}`;
    readError.hidden = false;
  } finally {
    readPending = false;
    markButton.removeAttribute('aria-disabled');
  }
});

editorForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const { mode, item } = editorState;
  if (mode === 'edit') return;
  const values = new FormData(editorForm);
  const read = (name) => String(values.get(name) ?? '').trim();
  const submit = byId('submit-edit');
  const error = byId('editor-error');
  const patch = { title: read('title'), question: read('question'), context: read('context') };
  error.hidden = true;
  if (mode === 'new' && (!patch.title || !patch.question)) {
    error.textContent = 'Enter a title and a question.';
    error.hidden = false;
    return;
  }
  if (mode === 'revision' && !read('revision-text')) {
    error.textContent = 'Enter the change you want Dot to consider.';
    error.hidden = false;
    return;
  }
  submit.disabled = true;
  try {
    if (mode === 'new') {
      const created = await desk.create({ ...patch, status: 'requested', read: false });
      setItems(desk.items);
      selectIndex(visibleItems.findIndex((entry) => entry.id === created.id));
      announce('Question saved.');
    } else if (mode === 'revision') {
      editorState.requestedAt ??= new Date().toISOString();
      const request = { text: read('revision-text'), status: 'open', requestedAt: editorState.requestedAt };
      await desk.update(item.id, {
        status: 'revising',
        revisionRequests: [...records(item.revisionRequests), request]
      }, item.version);
      setItems(desk.items);
      jumpToSection(sectionIndex('Discussion'));
      announce('Revision requested.');
    } else {
      await desk.remove(item.id, item.version);
      drafts.delete(item.id);
      setItems(desk.items);
      announce('Investigation removed.');
    }
    finishEditor();
  } catch (failure) {
    error.textContent = errorMessage(failure);
    error.hidden = false;
  } finally {
    submit.disabled = false;
  }
});

chapterStrip.addEventListener('input', (event) => {
  if (event.target.id === 'comment-text') drafts.set(selectedId, event.target.value);
});

chapterStrip.addEventListener('submit', async (event) => {
  if (event.target.id !== 'comment-form') return;
  event.preventDefault();
  if (commentPending) return;
  const id = selectedId;
  const value = String(new FormData(event.target).get('text') ?? '').trim();
  if (!value) {
    const error = byId('comment-error');
    error.textContent = 'Enter a comment.';
    error.hidden = false;
    fitChapter();
    return;
  }
  const button = event.submitter ?? event.target.querySelector('button[type="submit"]');
  const restoreSubmitFocus = document.activeElement === button;
  if (button) button.disabled = true;
  commentPending = true;
  try {
    await desk.comment(id, value);
    if (drafts.get(id)?.trim() === value) drafts.delete(id);
    setItems(desk.items);
    if (selectedId === id) {
      const composer = byId('comment-text');
      composer.defaultValue = drafts.get(id) ?? '';
      composer.value = composer.defaultValue;
      byId('comment-error').hidden = true;
    }
    announce('Comment posted.');
  } catch (failure) {
    if (selectedId === id) {
      const error = byId('comment-error');
      error.textContent = errorMessage(failure);
      error.hidden = false;
      fitChapter();
    }
  } finally {
    commentPending = false;
    const liveButton = byId('comment-form')?.querySelector('button[type="submit"]');
    if (liveButton) {
      liveButton.disabled = false;
      if (restoreSubmitFocus && selectedId === id && !liveButton.closest('[inert]') &&
          document.activeElement === document.body) {
        liveButton.focus({ preventScroll: true });
      }
    }
  }
});

try {
  desk = await openDesk({ kind: 'research', seeds, onChange: setItems });
  receiving = false;
  setItems(desk.items);
  render();
  for (const button of startButtons) button.disabled = false;
} catch (error) {
  connection.textContent = `Could not open the Research Desk. ${errorMessage(error)}`;
}
