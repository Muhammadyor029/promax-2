import { EDU_ITEMS, openEduGame } from './edu-engine.js'
import { drawIllustration } from './edu-art.js'
import { isDayMode, onThemeChange } from './theme.ts'
import { MEASUREMENT_TOPIC, NUMBER_WORDS, TOPIC_I18N, TOPIC_META, type Lang, type MathTopicId } from './math-copy.ts'
import { normalizeUzDeep, normalizeUzText } from './uz-text.ts'

interface MathTopic {
  id: MathTopicId
  title: string
  sub: string
  desc: string
  art: string
  accent: string
  itemIds: number[]
  prompts: { q: string; options: string[]; answer: string; explain: string }[]
}

function getLang(): Lang {
  const value = (window as any).__alifLang
  return value === 'kaa' || value === 'ru' || value === 'en' ? value : 'uz'
}

const NUMBER_GUIDE_COPY: Record<Lang, { title: string; sub: string }> = {
  uz: { title: "Raqam va uning nomi", sub: "Raqamni ko'rib, ona tilidagi nomini o'qing." },
  kaa: { title: 'San hám onıń atı', sub: 'Sandı kórip, ana tilindegi atın oqıń.' },
  ru: { title: 'Цифра и её название', sub: 'Смотрите на цифру и читайте её название.' },
  en: { title: 'Number and its name', sub: 'Look at the digit and read its name.' }
}

function getTopics(lang: Lang): MathTopic[] {
  const pack = TOPIC_I18N[lang] || TOPIC_I18N.uz
  const baseIds = TOPIC_META.filter((meta) => meta.id !== 'olcham').map((meta) => meta.id)
  const combined = TOPIC_META.map((meta) => {
    if (meta.id === 'olcham') return { ...meta, ...MEASUREMENT_TOPIC[lang] }
    return { ...meta, ...pack.topics[baseIds.indexOf(meta.id)] }
  })
  return normalizeUzDeep(combined, lang) as MathTopic[]
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function createMathView() {
  const section = document.getElementById('view-math') as HTMLElement | null
  const host = document.getElementById('math-host') as HTMLElement | null
  if (!section || !host) return { el: section || document.createElement('div'), enter() {}, leave() {} }

  let selected = 0
  let promptIdx = 0
  let promptFeedback: { ok: boolean; text: string } | null = null
  let promptOpts: string[] = []
  let karraN = 2
  let isVisible = false
  let artRaf = 0
  let artCanvases: Array<{ canvas: HTMLCanvasElement; art: string; accent: string; size: number }> = []

  function getPack() {
    const lang = getLang()
    return { lang, copy: TOPIC_I18N[lang] || TOPIC_I18N.uz, topics: getTopics(lang) }
  }

  function getTopic() { return getPack().topics[selected] }
  function getPrompt() { return getTopic().prompts[promptIdx % getTopic().prompts.length] }
  function resetPrompt() { promptFeedback = null; promptOpts = shuffle(getPrompt().options) }

  function stopArt() { if (artRaf) { cancelAnimationFrame(artRaf); artRaf = 0 } }

  function startArt() {
    stopArt()
    const tick = (ts: number) => {
      if (!isVisible) return
      artCanvases.forEach((entry) => {
        const ctx = entry.canvas.getContext('2d')
        if (ctx) drawIllustration(ctx, entry.art, entry.canvas.width / 2, entry.canvas.height / 2, entry.size, ts * 0.001, entry.accent)
      })
      artRaf = requestAnimationFrame(tick)
    }
    artRaf = requestAnimationFrame(tick)
  }

  function buildQuiz(prompt: { q: string; options: string[]; answer: string; explain: string }, copy: (typeof TOPIC_I18N)[Lang], className: string) {
    const quiz = document.createElement('div')
    quiz.className = `alpha-lab-body ${className}`
    quiz.innerHTML = `
      <div class="alpha-check-form">
        <div class="alpha-check-prompt">${prompt.q}</div>
        <div class="alpha-check-opts">${promptOpts.map((option) => `<button type="button" class="alpha-check-opt" data-val="${option}">${option}</button>`).join('')}</div>
        <div class="alpha-check-msg" style="color:${promptFeedback ? (promptFeedback.ok ? (isDayMode() ? '#047857' : '#5eead4') : (isDayMode() ? '#be123c' : '#ff8fab')) : ''}">${promptFeedback ? promptFeedback.text : ''}</div>
      </div>
    `
    quiz.querySelectorAll('.alpha-check-opt').forEach((button) => {
      button.addEventListener('click', () => {
        const value = (button as HTMLElement).dataset.val || ''
        if (value === prompt.answer) {
          promptFeedback = { ok: true, text: prompt.explain + ' ' + copy.next }
          render()
          setTimeout(() => { promptIdx++; promptFeedback = null; resetPrompt(); if (isVisible) render() }, 900)
        } else {
          promptFeedback = { ok: false, text: copy.retry }
          render()
        }
      })
    })
    return quiz
  }

  function render() {
    if (!host) return
    stopArt()
    artCanvases = []
    host.innerHTML = ''
    const { copy, topics } = getPack()
    const topic = topics[selected] || topics[0]
    const shell = document.createElement('div')
    shell.className = 'alpha-studio-shell math-studio-shell'

    const head = document.createElement('div')
    head.className = 'alpha-studio-head'
    head.innerHTML = `
      <div>
        <h2 class="alpha-head-title">${copy.head} <span class="alpha-count-tag">${topics.length} ${copy.tag}</span></h2>
        <p class="alpha-head-sub">${copy.sub}</p>
      </div>
    `
    shell.appendChild(head)

    const tabs = document.createElement('div')
    tabs.className = 'alpha-filter-row'
    topics.forEach((item, i) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `alpha-filter-btn ${i === selected ? 'is-active' : ''}`
      button.textContent = item.title
      button.addEventListener('click', () => { selected = i; promptIdx = 0; karraN = 2; resetPrompt(); render() })
      tabs.appendChild(button)
    })
    shell.appendChild(tabs)

    const layout = document.createElement('div')
    layout.className = 'alpha-matrix-layout math-layout'

    const left = document.createElement('div')
    left.className = 'alpha-matrix-board math-topic-board'
    topics.forEach((item, i) => {
      const card = document.createElement('button')
      card.type = 'button'
      card.className = `alpha-matrix-cell math-topic-cell ${i === selected ? 'is-selected' : ''}`
      card.innerHTML = `
        <span class="alpha-cell-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="alpha-cell-glyph" style="font-size:clamp(18px,2.4vw,28px)"><small>${item.title}</small></span>
        <span class="alpha-cell-word">${item.sub}</span>
      `
      card.addEventListener('click', () => { selected = i; promptIdx = 0; karraN = 2; resetPrompt(); render() })
      left.appendChild(card)
    })

    const stage = document.createElement('aside')
    stage.className = 'alpha-stage-card math-stage-card'

    if (topic.id === 'karra') {
      const karraStage = document.createElement('div')
      karraStage.className = 'karra-stage'
      karraStage.style.setProperty('--karra-accent', topic.accent)
      const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      const n = karraN
      const titleByLang: Record<Lang, string> = {
        uz: normalizeUzText(`${n} karra jadvali`) as string,
        kaa: `${n} kóbeytiw kestesi`,
        ru: `Таблица умножения на ${n}`,
        en: `${n} times table`
      }
      const tipByLang: Record<Lang, string> = {
        uz: normalizeUzText('Maslahat: naqşni kör, sakrab sanaşni ayt, keyin tez javob ber. 3 × 4 va 4 × 3 bir xil!') as string,
        kaa: 'Maslahat: naqıshqa qara, sekirip sanawdı ayt, keyin tez juwap ber. 3 × 4 hám 4 × 3 birdey!',
        ru: 'Подсказка: найдите закономерность, считайте прыжками, затем отвечайте быстро. 3 × 4 и 4 × 3 одинаковы!',
        en: 'Tip: spot the pattern, skip count, then answer fast. 3 × 4 and 4 × 3 are the same!'
      }
      const skipLabelByLang: Record<Lang, string> = {
        uz: normalizeUzText('Sakrab sanaş') as string,
        kaa: 'Sekirip sanaw',
        ru: 'Счёт прыжками',
        en: 'Skip count'
      }
      const pickLabelByLang: Record<Lang, string> = {
        uz: normalizeUzText('Karra tanlaş') as string,
        kaa: 'Kóbeytiw kestesin tańlaw',
        ru: 'Выбор таблицы умножения',
        en: 'Choose times table'
      }
      karraStage.innerHTML = `
        <div class="alpha-stage-meta"><span>${String(selected + 1).padStart(2, '0')} / ${topics.length}</span><span>·</span><span>${copy.section}</span></div>
        <div class="karra-head">
          <div>
            <div class="alpha-stage-pair karra-title" style="--entry-accent:${topic.accent}">${titleByLang[getLang()]}</div>
            <p class="alpha-spot-hint">${tipByLang[getLang()]}</p>
          </div>
          <canvas class="alpha-stage-art karra-art" width="124" height="124"></canvas>
        </div>
        <div class="karra-n-row" aria-label="${pickLabelByLang[getLang()]}">${numbers.map((value) => `<button type="button" class="karra-n-btn ${value === n ? 'is-active' : ''}" data-n="${value}" aria-pressed="${value === n}"><span class="karra-n-num">${value}</span><span class="karra-n-word">${NUMBER_WORDS[getLang()][value - 1]}</span></button>`).join('')}</div>
        <div class="karra-table" style="--karra-accent:${topic.accent}">
          ${numbers.map((m, i) => `<div class="karra-row" style="animation-delay:${i * 35}ms"><span class="karra-eq">${n} × ${m}</span><span class="karra-eq-sign">=</span><strong class="karra-ans">${n * m}</strong><span class="karra-dots" aria-hidden="true">${Array.from({ length: Math.min(m, 10) }, () => '<i></i>').join('')}</span></div>`).join('')}
        </div>
        <div class="karra-skip" aria-label="${skipLabelByLang[getLang()]}"><span class="karra-skip-label">${skipLabelByLang[getLang()]}</span>${numbers.map((m) => `<span class="karra-skip-chip" style="animation-delay:${m * 45}ms">${n * m}</span>`).join('')}</div>
      `
      const art = karraStage.querySelector('.karra-art') as HTMLCanvasElement | null
      if (art) artCanvases.push({ canvas: art, art: 'yulduz', accent: topic.accent, size: 96 })
      karraStage.querySelectorAll('.karra-n-btn').forEach((button) => {
        button.addEventListener('click', () => {
          karraN = Number((button as HTMLElement).dataset.n || 2)
          promptIdx = 0
          resetPrompt()
          render()
        })
      })
      const prompt = getPrompt()
      if (!promptOpts.length) resetPrompt()
      karraStage.appendChild(buildQuiz(prompt, copy, 'karra-quiz'))
      stage.appendChild(karraStage)
    } else {
      const top = document.createElement('div')
      top.className = 'alpha-stage-top'
      const info = document.createElement('div')
      info.className = 'alpha-stage-hero'
      info.innerHTML = `
        <div class="alpha-stage-meta"><span>${String(selected + 1).padStart(2, '0')} / ${topics.length}</span><span>·</span><span>${copy.section}</span></div>
        <div class="alpha-stage-pair" style="--entry-accent:${topic.accent}">${topic.title}</div>
        <p class="alpha-spot-hint">${topic.desc}</p>
        <div class="alpha-stage-words">${topic.itemIds.map((id) => { const item = EDU_ITEMS.find((x: any) => x.id === id); return item ? `<span class="alpha-word-chip">${item.title}</span>` : '' }).join('')}</div>
      `
      const art = document.createElement('canvas')
      art.width = 124
      art.height = 124
      art.className = 'alpha-stage-art'
      artCanvases.push({ canvas: art, art: topic.art, accent: topic.accent, size: 96 })
      top.append(info, art)
      stage.appendChild(top)
      if (topic.id === 'raqam') {
        const guideCopy = NUMBER_GUIDE_COPY[getLang()]
        const guide = document.createElement('div')
        guide.className = 'math-number-guide'
        guide.innerHTML = `
          <div class="math-number-guide-head"><strong>${copy.numbers || guideCopy.title}</strong><span>${copy.numbersSub || guideCopy.sub}</span></div>
          <div class="math-number-grid">${NUMBER_WORDS[getLang()].map((word, index) => `<div class="math-number-chip"><b>${index + 1}</b><span>${word}</span></div>`).join('')}</div>
        `
        stage.appendChild(guide)
      }
      const prompt = getPrompt()
      if (!promptOpts.length) resetPrompt()
      stage.appendChild(buildQuiz(prompt, copy, ''))
    }

    layout.append(left, stage)

    const dock = document.createElement('div')
    dock.className = 'alpha-games-dock math-games-dock'
    dock.innerHTML = `
      <div class="alpha-games-grid math-games-grid"></div>
    `
    const grid = dock.querySelector('.alpha-games-grid') as HTMLElement
    topic.itemIds.forEach((id) => {
      const item = EDU_ITEMS.find((x: any) => x.id === id)
      if (!item) return
      const card = document.createElement('div')
      card.className = 'alpha-game-card'
      card.innerHTML = `
        <button type="button" class="alpha-game-btn" data-role="play">
          <span class="alpha-game-glyph">${item.glyph}</span>
          <span class="alpha-game-info"><strong>${item.title}</strong><small>${item.subGlyph}</small></span>
          <span class="alpha-game-go" aria-hidden="true">→</span>
        </button>
        <button type="button" class="alpha-game-pvp-btn" data-role="pvp" title="PvP">1v2</button>
      `
      card.querySelector('[data-role="play"]')?.addEventListener('click', () => openEduGame(item))
      card.querySelector('[data-role="pvp"]')?.addEventListener('click', () => openEduGame({ ...item, config: { ...(item.config || {}), pvpMode: true } }))
      grid.appendChild(card)
    })

    layout.classList.add('math-layout--inline-games')
    layout.appendChild(dock)
    shell.appendChild(layout)

    host.appendChild(shell)
    if (isVisible) startArt()
  }

  onThemeChange(() => { if (isVisible) render() })
  window.addEventListener('alif:lang', () => { if (isVisible) { promptIdx = 0; resetPrompt(); render() } })

  return {
    el: section,
    enter() { isVisible = true; resetPrompt(); render() },
    leave() { isVisible = false; stopArt() }
  }
}
