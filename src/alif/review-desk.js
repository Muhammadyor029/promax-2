import { createPracticeCard, listReviews, practiceFor, removeReview } from './learning.js';

const copy = {
  uz: ['Takrorlaş','Yopiş','Öyin oxiridagi savolda adaşsang, mavzu şu yerdagi daftarga tuşadi.','Keyingi savol','Tayyor','Ötkaziş'],
  kaa: ['Qaytalaw','Jabıw','Oyın aqırında qátelesken sorawlarıńız usı jerde saqlanadı.','Keyingi soraw','Tayar','Ótkeriw'],
  ru: ['Повторение','Закрыть','Здесь появляются темы, в которых ты ошибся в конце игры.','Следующий вопрос','Готово','Пропустить'],
  en: ['Review','Close','Topics you miss in the end-of-game quiz appear here.','Next question','Done','Skip']
};

export function mountReviewDesk(section, trigger, cancelLaunch) {
  const dialog = document.createElement('dialog');
  dialog.className = 'review-desk';
  dialog.id = 'review-desk';
  dialog.setAttribute('aria-labelledby', 'review-desk-title');
  dialog.innerHTML = `
    <header class="review-desk-head">
      <h2 id="review-desk-title"></h2>
      <button type="button" class="review-desk-close" autofocus></button>
    </header>
    <div class="review-desk-body"></div>
    <div class="review-desk-actions"><button type="button" class="review-desk-next" hidden></button></div>`;
  section.append(dialog);

  const close = dialog.querySelector('.review-desk-close');
  const heading = dialog.querySelector('h2');
  const next = dialog.querySelector('.review-desk-next');
  const body = dialog.querySelector('.review-desk-body');
  const label = trigger.querySelector('span');
  let cursor = 0;
  let solved = false;
  const language = () => copy[window.__alifLang] || copy.uz;

  function sync() {
    const words = language();
    const count = listReviews().length;
    label.textContent = words[0] + (count ? ' · ' + count : '');
    heading.textContent = words[0];
    close.textContent = words[1];
    next.textContent = solved ? words[count ? 3 : 4] : words[5];
  }

  function showTopic() {
    const queue = listReviews();
    body.replaceChildren();
    solved = false;
    if (!queue.length) {
      const info = document.createElement('p');
      info.textContent = language()[2];
      body.append(info);
      next.hidden = true;
      sync();
      return;
    }

    cursor %= queue.length;
    const {id, turn} = queue[cursor];
    const topic = practiceFor(id, turn + 1);
    const question = createPracticeCard(topic, {
      id,
      onSolved() {
        removeReview(id);
        solved = true;
        next.hidden = false;
        sync();
      }
    });
    question.lang = 'uz';
    body.append(question);
    next.hidden = queue.length < 2;
    sync();
  }

  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    cancelLaunch();
    cursor = 0;
    showTopic();
    dialog.showModal();
  });
  close.addEventListener('click', () => dialog.close());
  next.addEventListener('click', () => {
    if (solved && !listReviews().length) {
      dialog.close();
      return;
    }
    if (!solved) cursor++;
    showTopic();
    body.querySelector('.lesson-options button')?.focus();
  });
  dialog.addEventListener('close', () => trigger.focus({preventScroll:true}));
  function refresh() {
    sync();
    if (dialog.open && !body.querySelector('.lesson-check')) showTopic();
  }
  return {
    sync: refresh,
    enter() {
      refresh();
      window.addEventListener('alif:reviews', refresh);
      window.addEventListener('storage', refresh);
    },
    leave() {
      window.removeEventListener('alif:reviews', refresh);
      window.removeEventListener('storage', refresh);
      if (dialog.open) dialog.close();
    }
  };
}
