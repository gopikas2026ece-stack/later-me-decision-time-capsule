const STORAGE_KEY = 'later-me-capsules-v1';
const form = document.querySelector('#entry-form');
const list = document.querySelector('#entry-list');
const template = document.querySelector('#entry-template');
const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
document.querySelector('#today').textContent = today.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
document.querySelector('#review-date').min = localDate;
document.querySelector('#review-date').value = localDate;
const confidence = document.querySelector('#confidence');
confidence.addEventListener('input', () => document.querySelector('#confidence-value').textContent = `${confidence.value} / 10`);
let entries = readEntries();
let activeFilter = 'all';

function readEntries() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; } }
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); }
function dateLabel(value) { return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); }
function isReady(entry) { return !entry.reflection && entry.reviewDate <= localDate; }
function addDetail(card, selector, value) {
  const block = card.querySelector(selector);
  if (!value) { block.remove(); return; }
  block.querySelector('p').textContent = value;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  entries.unshift({
    id: crypto.randomUUID(), decision: data.get('decision').trim(), category: data.get('category'), stakes: data.get('stakes'),
    reason: data.get('reason').trim(), optionA: data.get('optionA').trim(), optionB: data.get('optionB').trim(),
    prediction: data.get('prediction').trim(), confidence: Number(data.get('confidence')), changeMind: data.get('changeMind').trim(),
    control: data.get('control').trim(), reviewDate: data.get('reviewDate'), createdAt: localDate, checkins: [], reflection: null
  });
  save(); form.reset(); confidence.value = 5; document.querySelector('#confidence-value').textContent = '5 / 10'; document.querySelector('#review-date').value = localDate; render();
});

document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  activeFilter = tab.dataset.filter;
  document.querySelectorAll('.tab').forEach(item => item.classList.toggle('active', item === tab));
  render();
}));

function renderInsights() {
  const panel = document.querySelector('#insights');
  panel.replaceChildren();
  if (!entries.length) return;
  const reviewed = entries.filter(item => item.reflection);
  const categoryCounts = entries.reduce((counts, item) => { counts[item.category || 'Personal'] = (counts[item.category || 'Personal'] || 0) + 1; return counts; }, {});
  const favorite = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0];
  const confidenceAverage = reviewed.length ? Math.round(reviewed.reduce((sum, item) => sum + Number(item.confidence || 5), 0) / reviewed.length * 10) / 10 : null;
  const title = document.createElement('b'); title.textContent = 'A few patterns, just for you';
  const text = document.createElement('p');
  const calibrated = reviewed.filter(item => item.reflection && typeof item.reflection === 'object' && item.reflection.confidence);
  const delta = calibrated.length ? calibrated.reduce((sum, item) => sum + Number(item.reflection.confidence) - Number(item.confidence || 5), 0) / calibrated.length : 0;
  const confidencePattern = calibrated.length ? ` Your confidence is ${delta > .5 ? 'often higher' : delta < -.5 ? 'often lower' : 'about the same'} after revisiting (${calibrated.length} ${calibrated.length === 1 ? 'comparison' : 'comparisons'}).` : '';
  if (reviewed.length) text.textContent = `You’ve revisited ${reviewed.length} ${reviewed.length === 1 ? 'decision' : 'decisions'}. Your average confidence when sealing those capsules was ${confidenceAverage}/10.${confidencePattern} ${favorite[1] > 1 ? `${favorite[0]} comes up most often (${favorite[1]} capsules).` : `Your most-used area is ${favorite[0]}.`}`;
  else text.textContent = `${entries.length} ${entries.length === 1 ? 'capsule' : 'capsules'} saved so far. ${favorite[1] > 1 ? `${favorite[0]} comes up most often (${favorite[1]} capsules).` : `Your first capsule is about ${favorite[0]}.`} Revisit a capsule to start seeing your patterns.`;
  panel.append(title, text);
}

function render() {
  const ready = entries.filter(isReady).length;
  const reviewedCount = entries.filter(item => item.reflection).length;
  document.querySelector('#entry-count').textContent = `${entries.length} ${entries.length === 1 ? 'CAPSULE' : 'CAPSULES'}`;
  document.querySelector('#all-count').textContent = entries.length;
  document.querySelector('#open-count').textContent = ready;
  document.querySelector('#reviewed-count').textContent = reviewedCount;
  renderInsights();
  const shown = entries.filter(item => activeFilter === 'all' || (activeFilter === 'open' && isReady(item)) || (activeFilter === 'reviewed' && item.reflection));
  list.replaceChildren();
  if (!shown.length) {
    const message = activeFilter === 'open' ? ['Nothing waiting just yet.', 'Capsules appear here on the date you chose.'] : activeFilter === 'reviewed' ? ['Your story starts here.', 'Revisit a capsule when its date arrives and add what happened.'] : ['A note for your future self.', 'Write down a decision on the left. It’ll be here when you want to look back.'];
    const empty = document.createElement('div'); empty.className = 'empty-state';
    const title = document.createElement('b'); title.textContent = message[0];
    const detail = document.createElement('p'); detail.textContent = message[1]; empty.append(title, detail); list.append(empty); return;
  }
  shown.forEach(entry => {
    entry.checkins ||= [];
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector('.entry-date').textContent = `SEALED ${dateLabel(entry.createdAt)} · OPEN ${dateLabel(entry.reviewDate)}`;
    const status = card.querySelector('.status');
    status.textContent = entry.reflection ? 'REVISITED' : isReady(entry) ? 'READY TO REVISIT' : 'SEALED';
    if (entry.reflection) status.classList.add('reviewed');
    const meta = card.querySelector('.entry-meta');
    [entry.category || 'Personal', `${entry.stakes || 'Medium'} stakes`].forEach(value => { const chip = document.createElement('span'); chip.className = 'meta-chip'; chip.textContent = value; meta.append(chip); });
    card.querySelector('h3').textContent = entry.decision;
    addDetail(card, '.detail-reason', entry.reason);
    const options = card.querySelector('.detail-options');
    if (!entry.optionA && !entry.optionB) options.remove();
    else { options.querySelector('.option-a').textContent = entry.optionA ? `A · ${entry.optionA}` : ''; options.querySelector('.option-b').textContent = entry.optionB ? `B · ${entry.optionB}` : ''; }
    addDetail(card, '.detail-prediction', entry.prediction);
    addDetail(card, '.detail-confidence', `${entry.confidence || 5} / 10`);
    addDetail(card, '.detail-change', entry.changeMind);
    addDetail(card, '.detail-control', entry.control);
    const checkinArea = card.querySelector('.checkin-area');
    if (entry.checkins.length) {
      const history = document.createElement('div'); history.className = 'checkin-history entry-detail';
      const label = document.createElement('span'); label.textContent = `CHECK-INS · ${entry.checkins.length}`; history.append(label);
      entry.checkins.forEach(checkin => { const line = document.createElement('p'); line.textContent = `${dateLabel(checkin.date)} — ${checkin.text}`; history.append(line); });
      checkinArea.append(history);
    }
    if (!entry.reflection && !isReady(entry)) {
      const button = document.createElement('button'); button.className = 'checkin-button'; button.type = 'button'; button.textContent = '＋ Add a quick check-in';
      button.addEventListener('click', () => showCheckin(checkinArea, entry)); checkinArea.append(button);
    }
    const review = card.querySelector('.review-area');
    if (entry.reflection) showSavedReflection(review, entry.reflection);
    else if (isReady(entry)) {
      const button = document.createElement('button'); button.className = 'review-button'; button.type = 'button'; button.textContent = '↗  Revisit this decision';
      button.addEventListener('click', () => showReflection(review, entry)); review.append(button);
    }
    card.querySelector('.delete-button').addEventListener('click', () => { entries = entries.filter(item => item.id !== entry.id); save(); render(); });
    list.append(card);
  });
}

function showCheckin(container, entry) {
  container.replaceChildren();
  const area = document.createElement('div'); area.className = 'checkin-form';
  const label = document.createElement('label'); label.textContent = 'Has anything changed since you sealed this?';
  const input = document.createElement('textarea'); input.maxLength = 280; input.className = 'reflection-input'; input.placeholder = 'A quick update for future you…';
  const button = document.createElement('button'); button.type = 'button'; button.className = 'review-button'; button.textContent = 'Save check-in'; button.style.marginTop = '8px';
  button.addEventListener('click', () => { if (!input.value.trim()) { input.focus(); return; } entry.checkins.push({ date: localDate, text: input.value.trim() }); save(); render(); });
  area.append(label, input, button); container.append(area); input.focus();
}

function showReflection(container, entry) {
  container.replaceChildren();
  const formArea = document.createElement('div'); formArea.className = 'reflection-form';
  const prompts = [['outcome', 'What happened?', 'Describe how the decision played out…'], ['surprise', 'What surprised you?', 'Anything different from what you expected?'], ['learning', 'What did you learn, or what would you tell past you?', 'A lesson, reassurance, or next step…']];
  const inputs = {};
  prompts.forEach(([key, prompt, placeholder]) => {
    const label = document.createElement('label'); label.textContent = prompt; label.htmlFor = `${key}-${entry.id}`;
    const input = document.createElement('textarea'); input.id = label.htmlFor; input.className = 'reflection-input'; input.maxLength = 400; input.placeholder = placeholder; inputs[key] = input; formArea.append(label, input);
  });
  const confidenceLabel = document.createElement('label'); confidenceLabel.htmlFor = `confidence-now-${entry.id}`; confidenceLabel.textContent = 'How confident do you feel now?';
  const confidenceNow = document.createElement('input'); confidenceNow.type = 'range'; confidenceNow.min = '1'; confidenceNow.max = '10'; confidenceNow.value = String(entry.confidence || 5); confidenceNow.id = confidenceLabel.htmlFor;
  const confidenceValue = document.createElement('span'); confidenceValue.className = 'review-confidence-value'; confidenceValue.textContent = `${confidenceNow.value} / 10`;
  confidenceNow.addEventListener('input', () => confidenceValue.textContent = `${confidenceNow.value} / 10`);
  formArea.append(confidenceLabel, confidenceNow, confidenceValue);
  const button = document.createElement('button'); button.className = 'review-button'; button.type = 'button'; button.textContent = 'Save reflection'; button.style.marginTop = '10px';
  button.addEventListener('click', () => {
    if (!inputs.outcome.value.trim() && !inputs.surprise.value.trim() && !inputs.learning.value.trim()) { inputs.outcome.focus(); return; }
    entry.reflection = { outcome: inputs.outcome.value.trim(), surprise: inputs.surprise.value.trim(), learning: inputs.learning.value.trim(), confidence: Number(confidenceNow.value) }; entry.reviewedAt = localDate; save(); render();
  });
  formArea.append(button); container.append(formArea); inputs.outcome.focus();
}

function showSavedReflection(container, reflection) {
  const values = typeof reflection === 'string' ? { outcome: reflection } : reflection;
  const labels = [['outcome', 'WHAT HAPPENED'], ['surprise', 'WHAT SURPRISED ME'], ['learning', 'WHAT I LEARNED']];
  labels.forEach(([key, title]) => {
    if (!values[key]) return;
    const block = document.createElement('div'); block.className = 'review-saved entry-detail';
    const label = document.createElement('span'); label.textContent = title;
    const text = document.createElement('p'); text.textContent = values[key]; block.append(label, text); container.append(block);
  });
}
render();
