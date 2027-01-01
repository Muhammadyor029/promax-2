import './qirov-chat.css';
import { hasPrivateDetails, readRequest, replyFor } from './qirov-search.js';
import { penguinArt, seasonForMonth } from './penguin.js';

const api = '/api/qirov';
const remoteAdvice = location.hostname === 'vesnauz.onrender.com';
const adviceApi = remoteAdvice
  ? 'https://vesna-qirov-api.onrender.com/api/qirov/advice'
  : api + '/advice';
const introductoryPrompts = [
  '1-sinf uchun harf o‘yini',
  '3-sinf uchun ko‘paytirish o‘yini',
  'Kasrni qanday tushunsam bo‘ladi?'
];

export function initQirovChat(section, items, playGame) {
  const launch = section.querySelector('#qirov-launch');
  const dialog = section.querySelector('#qirov-chat');
  const close = dialog.querySelector('.qirov-close');
  const portrait = dialog.querySelector('.qirov-chat-avatar');
  const status = dialog.querySelector('.qirov-mode');
  const form = dialog.querySelector('form');
  const input = form.querySelector('input');
  const sendButton = form.querySelector('button');
  const messages = dialog.querySelector('.qirov-messages');
  const suggestions = dialog.querySelector('.qirov-suggestions');
  let context = {};
  let active = null;
  let study = null;
  let warmed = false;
  let modelReady = false;
  let probed = false;

  launch.hidden = false;
  portrait.innerHTML = penguinArt(seasonForMonth(new Date().getMonth()));
  launch.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    launch.setAttribute('aria-expanded', 'true');
    if (remoteAdvice && !warmed) {
      warmed = true;
      void fetch(adviceApi, { credentials: 'omit', signal: AbortSignal.timeout(45000) })
        .then(response => { if (!response.ok) warmed = false; })
        .catch(() => { warmed = false; });
    } else if (!remoteAdvice && !probed) {
      void checkModel();
    }
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    launch.setAttribute('aria-expanded', 'false');
    active?.abort();
    study?.abort();
    if (!document.querySelector('#edu-modal[aria-hidden="false"]')) launch.focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    void ask(input.value);
  });

  async function checkModel() {
    probed = true;
    try {
      const response = await fetch(api, { signal: AbortSignal.timeout(2600), cache: 'no-store' });
      if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
        modelReady = (await response.json()).available === true;
      }
    } catch {
      modelReady = false;
    }
    if (modelReady) status.textContent = 'Katalog va lokal AI';
    else probed = false;
  }

  function promptButton(text) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', () => {
      if (active) return;
      if (text === 'Boshqa mavzular') {
        context = {};
        showSuggestions(introductoryPrompts);
        return;
      }
      void ask(text);
    });
    return button;
  }

  function showSuggestions(nextPrompts) {
    suggestions.replaceChildren(...nextPrompts.map(promptButton));
  }

  function showMessage(text, role, games = []) {
    if (messages.childElementCount >= 20) messages.firstElementChild.remove();
    const content = document.createElement('article');
    content.className = `qirov-message qirov-message--${role}`;
    content.setAttribute('aria-label', role === 'user' ? 'Savoling' : 'Qirovning javobi');
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    content.append(paragraph);
    if (games.length) {
      const list = document.createElement('ul');
      for (const game of games) {
        const entry = document.createElement('li');
        const button = document.createElement('button');
        const title = document.createElement('strong');
        const detail = document.createElement('span');
        const action = document.createElement('span');
        button.type = 'button';
        button.className = 'qirov-game';
        button.dataset.qirovGame = String(game.id);
        title.textContent = game.title;
        detail.textContent = game.desc;
        action.className = 'qirov-game-action';
        action.textContent = 'O‘ynash →';
        button.append(title, detail, action);
        button.addEventListener('click', () => {
          dialog.close();
          launch.focus();
          playGame(game);
        });
        entry.append(button);
        list.append(entry);
      }
      content.append(list);
    }
    messages.append(content);
    messages.scrollTop = messages.scrollHeight;
    return content;
  }

  async function modelTopic(question, signal) {
    const response = await fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(7500)])
    });
    if (!response.ok) return null;
    return (await response.json()).topic;
  }

  async function attachAdvice(message, request) {
    if (!request.hint || !request.topic) return;
    study?.abort();
    const controller = new AbortController();
    study = controller;
    try {
      const response = await fetch(adviceApi, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: request.topic, grade: request.grade }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(17000)])
      });
      if (!response.ok) return;
      const answer = await response.json();
      if (!dialog.open || study !== controller || !message.isConnected ||
          answer.provider !== 'zai' || typeof answer.tip !== 'string' || !answer.tip.trim() || answer.tip.length > 360) return;
      const addition = document.createElement('p');
      addition.className = 'qirov-ai-message';
      const label = document.createElement('strong');
      label.textContent = 'Qirov · Z.ai maslahati';
      addition.append(label, document.createTextNode(answer.tip));
      message.append(addition);
      messages.scrollTop = messages.scrollHeight;
    } catch {
      // The locally prepared learning tip is already visible.
    } finally {
      if (study === controller) study = null;
    }
  }

  async function ask(raw) {
    const question = raw.trim().slice(0, 240);
    if (!question || active) return;
    input.value = '';
    if (hasPrivateDetails(question)) {
      showMessage('Telefon raqami yoki elektron pochtani yozmasdan, faqat mavzuni ayt. Masalan, «2-sinf uchun o‘qish».', 'qirov');
      return;
    }
    showMessage(question, 'user');
    let request = readRequest(question, context);
    let result = replyFor(request, items);
    if (modelReady && !request.direct && !result.games.length && request.tokens.length) {
      const controller = new AbortController();
      active = controller;
      dialog.dataset.thinking = 'true';
      sendButton.disabled = true;
      try {
        const topic = await modelTopic(question, controller.signal);
        if (topic) {
          request = readRequest(question, context, topic);
          result = replyFor(request, items);
        }
      } catch {
        modelReady = false;
        probed = false;
        status.textContent = 'Katalog yordamchisi';
      } finally {
        active = null;
        delete dialog.dataset.thinking;
        sendButton.disabled = false;
      }
      if (controller.signal.aborted) return;
    }
    context = { grade: request.grade, topic: request.topic };
    study?.abort();
    const message = showMessage(result.text, 'qirov', result.games);
    void attachAdvice(message, request);
    const next = [];
    if (request.grade && request.grade < 4) next.push(`${request.grade + 1}-sinf o‘yinlari`);
    if (request.topic && !request.hint) next.push('Qanday mashq qilsam bo‘ladi?');
    if (request.grade || request.topic) next.push('Boshqa mavzular');
    showSuggestions(next.length ? next : introductoryPrompts);
  }

  showMessage('Salom, men Qirov! Nima o‘rganmoqchisan? Sinfingni yoki mavzuni yoz, birga mos o‘yin topamiz.', 'qirov');
  showSuggestions(introductoryPrompts);
}
