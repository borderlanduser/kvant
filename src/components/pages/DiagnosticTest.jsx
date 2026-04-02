import { useState } from 'react'
import { submitAIAnswer } from '../../api/api'

const BASE_URL = 'http://127.0.0.1:8000/api'
const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('access_token')}`,
})

const ANSWER_LABELS = { a: 'А', b: 'Б', c: 'В', d: 'Г' }
const TOTAL_QUESTIONS = 10

const LEVELS = [
  { min: 0,  max: 40,  label: 'Начинающий',  icon: '🌱', color: '#51C878',
    desc: 'Начнём с основ — шаг за шагом всё получится!',
    recommendation: 'Подберём задания полегче, чтобы выстроить уверенную базу.' },
  { min: 40, max: 70,  label: 'Средний',     icon: '📚', color: '#91D9F2',
    desc: 'Хорошая база! Будем углублять и расширять знания.',
    recommendation: 'Чередуем средние и сложные задания для роста.' },
  { min: 70, max: 101, label: 'Продвинутый', icon: '🏆', color: '#F4B51E',
    desc: 'Отличный результат! Сразу переходим к сложным темам.',
    recommendation: 'Подберём сложные задания, чтобы не скучать.' },
]
function getLevel(pct) { return LEVELS.find(l => pct >= l.min && pct < l.max) ?? LEVELS[0] }

// Сложность для YandexGPT по уровню (1=легко, 3=средне, 5=сложно)
function getDifficulty(questionIndex, totalCorrect) {
  const ratio = totalCorrect / Math.max(questionIndex, 1)
  if (ratio >= 0.8) return 5   // Отвечает хорошо — усложняем
  if (ratio >= 0.5) return 3   // Средне
  return 1                      // Слабо — упрощаем
}

// Расширенный банк вопросов: easy / medium / hard для каждого предмета
const FALLBACK = {
  'Математика': {
    easy: [
      { question: 'Чему равно 3/4 + 1/4?', options: { a: '1', b: '3/8', c: '1/2', d: '2' }, correct_index: 'a', explanation: '3/4 + 1/4 = 4/4 = 1' },
      { question: 'Чему равно 6 × 7?', options: { a: '42', b: '48', c: '36', d: '54' }, correct_index: 'a', explanation: '6 × 7 = 42' },
      { question: 'Периметр квадрата со стороной 4 см?', options: { a: '16 см', b: '8 см', c: '12 см', d: '20 см' }, correct_index: 'a', explanation: 'P = 4 × 4 = 16 см' },
      { question: 'Сколько минут в 2 часах?', options: { a: '120', b: '100', c: '60', d: '200' }, correct_index: 'a', explanation: '2 × 60 = 120 минут' },
    ],
    medium: [
      { question: 'Чему равно 15% от 200?', options: { a: '30', b: '25', c: '15', d: '20' }, correct_index: 'a', explanation: '15% от 200 = 200 × 0.15 = 30' },
      { question: 'Решение уравнения: 2x + 4 = 10', options: { a: 'x = 3', b: 'x = 5', c: 'x = 7', d: 'x = 2' }, correct_index: 'a', explanation: '2x = 6, x = 3' },
      { question: 'Чему равно 2³?', options: { a: '8', b: '6', c: '9', d: '4' }, correct_index: 'a', explanation: '2³ = 2×2×2 = 8' },
      { question: 'Площадь прямоугольника 6×4?', options: { a: '24', b: '20', c: '10', d: '48' }, correct_index: 'a', explanation: 'S = 6 × 4 = 24' },
      { question: 'Среднее арифметическое 4, 6, 8?', options: { a: '6', b: '5', c: '7', d: '18' }, correct_index: 'a', explanation: '(4+6+8)/3 = 6' },
    ],
    hard: [
      { question: 'Чему равно √81?', options: { a: '9', b: '8', c: '7', d: '18' }, correct_index: 'a', explanation: '√81 = 9, так как 9² = 81' },
      { question: 'sin 30° =', options: { a: '0.5', b: '1', c: '0', d: '√3/2' }, correct_index: 'a', explanation: 'sin 30° = 1/2 = 0.5' },
      { question: 'Решение системы: x+y=5, x-y=1', options: { a: 'x=3, y=2', b: 'x=2, y=3', c: 'x=4, y=1', d: 'x=1, y=4' }, correct_index: 'a', explanation: 'Складываем: 2x=6, x=3; y=2' },
      { question: 'Чему равно (a+b)²?', options: { a: 'a²+2ab+b²', b: 'a²+b²', c: '2a+2b', d: 'a²-b²' }, correct_index: 'a', explanation: 'Формула квадрата суммы: a²+2ab+b²' },
    ],
  },
  'Русский язык': {
    easy: [
      { question: 'Какое слово является существительным?', options: { a: 'Книга', b: 'Читать', c: 'Быстрый', d: 'Громко' }, correct_index: 'a', explanation: 'Книга — предмет, отвечает на вопрос "что?"' },
      { question: 'Найди имя прилагательное:', options: { a: 'Синий', b: 'Синеть', c: 'Синь', d: 'По-синему' }, correct_index: 'a', explanation: 'Синий — прилагательное, отвечает на вопрос "какой?"' },
      { question: 'В каком слове пишется "жи-ши"?', options: { a: 'Жизнь', b: 'Жонглёр', c: 'Жёлудь', d: 'Жалеть' }, correct_index: 'a', explanation: 'Жи-ши пишется с И: жизнь, шить, жир' },
      { question: 'Найди глагол:', options: { a: 'Бежать', b: 'Быстрый', c: 'Бег', d: 'Бегун' }, correct_index: 'a', explanation: 'Бежать — глагол, отвечает на вопрос "что делать?"' },
    ],
    medium: [
      { question: 'Что такое синоним?', options: { a: 'Слово с похожим значением', b: 'Противоположное слово', c: 'Однокоренное слово', d: 'Устаревшее слово' }, correct_index: 'a', explanation: 'Синонимы — слова с близким значением' },
      { question: 'Найди деепричастие:', options: { a: 'Читая', b: 'Читающий', c: 'Прочитанный', d: 'Чтение' }, correct_index: 'a', explanation: 'Читая — деепричастие (что делая?)' },
      { question: 'Как пишется "не" с глаголами?', options: { a: 'Раздельно', b: 'Слитно всегда', c: 'Через дефис', d: 'По смыслу' }, correct_index: 'a', explanation: 'Не с глаголами раздельно (кроме слов без "не")' },
      { question: 'Что такое корень слова?', options: { a: 'Главная часть с общим значением', b: 'Окончание', c: 'Суффикс', d: 'Приставка' }, correct_index: 'a', explanation: 'Корень — главная морфема со значением' },
    ],
    hard: [
      { question: 'Что такое метафора?', options: { a: 'Перенос значения по сходству', b: 'Сравнение через "как"', c: 'Олицетворение', d: 'Повтор' }, correct_index: 'a', explanation: 'Метафора — скрытое сравнение: "горит закат"' },
      { question: 'Что такое ССП?', options: { a: 'Предложение с сочинительными союзами', b: 'С подчинительными союзами', c: 'С одной основой', d: 'Бессоюзное' }, correct_index: 'a', explanation: 'ССП — части соединены союзами и, а, но, или' },
      { question: 'Найди предложение с причастным оборотом:', options: { a: 'Книга, прочитанная мной, интересна.', b: 'Я читал книгу.', c: 'Книга интересная.', d: 'Читая книгу, я думал.' }, correct_index: 'a', explanation: '"прочитанная мной" — причастный оборот' },
      { question: 'Что такое инверсия в поэзии?', options: { a: 'Обратный порядок слов', b: 'Повтор звуков', c: 'Перенос значения', d: 'Сравнение' }, correct_index: 'a', explanation: 'Инверсия — намеренный обратный порядок слов для выразительности' },
    ],
  },
  'Биология': {
    easy: [
      { question: 'Из чего состоит клетка?', options: { a: 'Ядро, мембрана, цитоплазма', b: 'Только ядро', c: 'Только мембрана', d: 'Хромосомы' }, correct_index: 'a', explanation: 'Основные части клетки: ядро, мембрана, цитоплазма' },
      { question: 'Какой орган отвечает за дыхание?', options: { a: 'Лёгкие', b: 'Печень', c: 'Желудок', d: 'Почки' }, correct_index: 'a', explanation: 'Лёгкие — орган дыхания' },
      { question: 'Что едят травоядные животные?', options: { a: 'Растения', b: 'Мясо', c: 'Всё подряд', d: 'Грибы' }, correct_index: 'a', explanation: 'Травоядные питаются растительной пищей' },
    ],
    medium: [
      { question: 'Что производят растения при фотосинтезе?', options: { a: 'Кислород и глюкозу', b: 'Углекислый газ', c: 'Азот', d: 'Воду' }, correct_index: 'a', explanation: 'При фотосинтезе выделяется кислород и образуется глюкоза' },
      { question: 'Сколько камер в сердце человека?', options: { a: '4', b: '2', c: '3', d: '6' }, correct_index: 'a', explanation: 'Сердце человека четырёхкамерное' },
      { question: 'Что такое хлорофилл?', options: { a: 'Зелёный пигмент растений', b: 'Белок крови', c: 'Вид бактерий', d: 'Тип клетки' }, correct_index: 'a', explanation: 'Хлорофилл — пигмент для фотосинтеза' },
    ],
    hard: [
      { question: 'Что такое митоз?', options: { a: 'Деление клетки с сохранением числа хромосом', b: 'Деление с уменьшением хромосом', c: 'Слияние клеток', d: 'Гибель клетки' }, correct_index: 'a', explanation: 'Митоз — деление, при котором дочерние клетки получают тот же набор хромосом' },
      { question: 'Какой отдел нервной системы управляет непроизвольными функциями?', options: { a: 'Вегетативная', b: 'Соматическая', c: 'Центральная', d: 'Периферическая' }, correct_index: 'a', explanation: 'Вегетативная нервная система управляет дыханием, пищеварением и т.д.' },
    ],
  },
  'Физика': {
    easy: [
      { question: 'Единица измерения силы?', options: { a: 'Ньютон', b: 'Джоуль', c: 'Ватт', d: 'Паскаль' }, correct_index: 'a', explanation: 'Сила измеряется в ньютонах (Н)' },
      { question: 'Что такое инерция?', options: { a: 'Свойство тела сохранять состояние движения', b: 'Сила притяжения', c: 'Скорость тела', d: 'Масса тела' }, correct_index: 'a', explanation: 'Инерция — свойство тела сохранять своё состояние' },
      { question: 'В чём измеряется температура?', options: { a: 'В градусах Цельсия', b: 'В ньютонах', c: 'В джоулях', d: 'В амперах' }, correct_index: 'a', explanation: 'Температура измеряется в градусах Цельсия (°C)' },
    ],
    medium: [
      { question: 'Формула работы A = ?', options: { a: 'F × s', b: 'F × t', c: 'm × v', d: 'm × g' }, correct_index: 'a', explanation: 'Работа A = F × s (сила на перемещение)' },
      { question: 'Что измеряет амперметр?', options: { a: 'Силу тока', b: 'Напряжение', c: 'Сопротивление', d: 'Мощность' }, correct_index: 'a', explanation: 'Амперметр измеряет силу тока в амперах' },
      { question: 'Чему равна скорость света?', options: { a: '300 000 км/с', b: '30 000 км/с', c: '3 000 км/с', d: '150 000 км/с' }, correct_index: 'a', explanation: 'Скорость света ≈ 300 000 км/с' },
    ],
    hard: [
      { question: 'Закон Ома: I = ?', options: { a: 'U/R', b: 'U×R', c: 'R/U', d: 'P/U' }, correct_index: 'a', explanation: 'Закон Ома: I = U/R (ток = напряжение / сопротивление)' },
      { question: 'Что такое КПД?', options: { a: 'Отношение полезной работы к затраченной', b: 'Скорость работы', c: 'Мощность двигателя', d: 'Сила трения' }, correct_index: 'a', explanation: 'КПД = A_полезная / A_затраченная × 100%' },
      { question: 'Второй закон Ньютона: F = ?', options: { a: 'm × a', b: 'm × v', c: 'm × g', d: 'p / t' }, correct_index: 'a', explanation: 'F = ma — сила равна произведению массы на ускорение' },
    ],
  },
  'История': {
    easy: [
      { question: 'В каком году крещение Руси?', options: { a: '988', b: '862', c: '1054', d: '1147' }, correct_index: 'a', explanation: 'Крещение Руси — 988 год, при князе Владимире' },
      { question: 'Кто основал Москву?', options: { a: 'Юрий Долгорукий', b: 'Иван Грозный', c: 'Александр Невский', d: 'Дмитрий Донской' }, correct_index: 'a', explanation: 'Москва основана Юрием Долгоруким в 1147 году' },
      { question: 'Когда началась Первая мировая война?', options: { a: '1914', b: '1939', c: '1905', d: '1917' }, correct_index: 'a', explanation: 'Первая мировая война началась в 1914 году' },
    ],
    medium: [
      { question: 'Когда была Куликовская битва?', options: { a: '1380', b: '1240', c: '1480', d: '1612' }, correct_index: 'a', explanation: 'Куликовская битва — 1380 год' },
      { question: 'Что такое феодализм?', options: { a: 'Система земельной зависимости', b: 'Вид торговли', c: 'Форма религии', d: 'Тип государства' }, correct_index: 'a', explanation: 'Феодализм — система, при которой крестьяне зависят от феодалов' },
      { question: 'Кто правил в России во время реформ 1861 года?', options: { a: 'Александр II', b: 'Николай I', c: 'Александр I', d: 'Пётр I' }, correct_index: 'a', explanation: 'Александр II отменил крепостное право в 1861 году' },
    ],
    hard: [
      { question: 'Что такое "Смутное время"?', options: { a: 'Период политического кризиса начала XVII века', b: 'Эпоха реформ Петра I', c: 'Монгольское нашествие', d: 'Гражданская война 1918-1920' }, correct_index: 'a', explanation: 'Смутное время — 1598-1613, период кризиса власти и интервенции' },
      { question: 'Причина Первой мировой войны?', options: { a: 'Система союзов и убийство Франца Фердинанда', b: 'Нападение Германии на СССР', c: 'Революция во Франции', d: 'Распад Османской империи' }, correct_index: 'a', explanation: 'Поводом стало убийство эрцгерцога в Сараево, причина — система военных союзов' },
    ],
  },
  'Английский': {
    easy: [
      { question: 'Переведи: "Hello, my name is Anna"', options: { a: 'Привет, меня зовут Анна', b: 'Пока, я Анна', c: 'Привет, где Анна?', d: 'Меня не зовут Анна' }, correct_index: 'a', explanation: 'Hello = Привет, my name is = меня зовут' },
      { question: 'Что означает "beautiful"?', options: { a: 'Красивый', b: 'Быстрый', c: 'Большой', d: 'Умный' }, correct_index: 'a', explanation: 'beautiful = красивый' },
      { question: 'Множественное число "cat"?', options: { a: 'cats', b: 'cat', c: 'cates', d: 'caties' }, correct_index: 'a', explanation: 'cat → cats (правильное мн. число)' },
    ],
    medium: [
      { question: 'Какое время: "She played tennis yesterday"?', options: { a: 'Past Simple', b: 'Present Simple', c: 'Future Simple', d: 'Present Perfect' }, correct_index: 'a', explanation: 'played + yesterday = Past Simple' },
      { question: 'Переведи: "Can you help me?"', options: { a: 'Можешь помочь мне?', b: 'Ты помог мне?', c: 'Ты поможешь мне?', d: 'Ты помогаешь мне?' }, correct_index: 'a', explanation: 'Can = модальный глагол возможности/просьбы' },
      { question: 'Множественное число "child"?', options: { a: 'children', b: 'childs', c: 'childes', d: 'child' }, correct_index: 'a', explanation: 'child → children (неправильное мн. число)' },
    ],
    hard: [
      { question: 'Какое время: "If I had studied, I would have passed"?', options: { a: 'Third Conditional', b: 'First Conditional', c: 'Second Conditional', d: 'Zero Conditional' }, correct_index: 'a', explanation: 'If + Past Perfect + would have = Third Conditional (нереальное прошлое)' },
      { question: 'Переведи: "He said that he had been working all day"', options: { a: 'Он сказал, что работал весь день', b: 'Он скажет, что работает', c: 'Он говорит, что будет работать', d: 'Он работал и сказал' }, correct_index: 'a', explanation: 'Косвенная речь с Past Perfect Continuous' },
      { question: 'Что такое "passive voice"?', options: { a: 'Страдательный залог', b: 'Действительный залог', c: 'Косвенная речь', d: 'Вопросительная форма' }, correct_index: 'a', explanation: 'Passive voice = страдательный залог: The book was written by him.' },
    ],
  },
}

function getQuestionsForLevel(subjectName, difficulty) {
  const bank = FALLBACK[subjectName]
  if (!bank) return []
  if (difficulty <= 1) return [...(bank.easy || []), ...(bank.medium || [])].sort(() => Math.random() - 0.5)
  if (difficulty <= 3) return [...(bank.medium || []), ...(bank.hard || [])].sort(() => Math.random() - 0.5)
  return [...(bank.hard || []), ...(bank.medium || [])].sort(() => Math.random() - 0.5)
}

export default function DiagnosticTest({ subjectName, subjectId, topicIds = [], onComplete, onSkip }) {
  const [phase,     setPhase]     = useState('intro')
  const [questions, setQuestions] = useState([])
  const [current,   setCurrent]   = useState(0)
  const [selected,  setSelected]  = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [answers,   setAnswers]   = useState([])  // { correct: bool }[]
  const [loadingQ,  setLoadingQ]  = useState(false)

  const getRandomTopicId = () => {
    if (!topicIds.length) return null
    return topicIds[Math.floor(Math.random() * topicIds.length)]
  }

  const correctSoFar = () => answers.filter(a => a.correct).length

  const loadQuestions = async () => {
    setLoadingQ(true)
    const loaded = []
    const askedQ = []

    for (let i = 0; i < TOTAL_QUESTIONS; i++) {
      const difficulty = getDifficulty(i, correctSoFar())
      const topicId    = getRandomTopicId()

      // Пробуем YandexGPT
      try {
        const params = new URLSearchParams({ topic_id: topicId, difficulty })
        if (askedQ.length > 0) params.append('exclude', askedQ.slice(-3).join('|||'))
        const res = await fetch(`${BASE_URL}/recommendations/ai-task/?${params}`, { headers: authHeaders() })
        if (res.ok) {
          const data = await res.json()
          if (data?.question && !askedQ.includes(data.question)) {
            askedQ.push(data.question)
            loaded.push({ question: data.question, options: data.options, correct_index: data.correct_index, explanation: data.explanation, topic_id: topicId, real_task_id: data.real_task_id ?? null })
            continue
          }
        }
      } catch {}

      // Fallback из банка по сложности
      const fb = getQuestionsForLevel(subjectName, difficulty)
      const unused = fb.filter(q => !askedQ.includes(q.question))
      if (unused.length > 0) {
        askedQ.push(unused[0].question)
        loaded.push({ ...unused[0], topic_id: null, real_task_id: null })
      }
    }

    // Дедупликация
    const unique = []
    const seen = new Set()
    for (const q of loaded) {
      if (!seen.has(q.question)) { seen.add(q.question); unique.push(q) }
    }
    setQuestions(unique.slice(0, TOTAL_QUESTIONS))
    setLoadingQ(false)
  }

  const startTest = async () => { setPhase('test'); await loadQuestions() }

  const handleSubmit = async () => {
    if (!selected) return
    setSubmitted(true)
    const q = questions[current]
    const isCorrect = selected === q.correct_index
    if (q.topic_id) {
      try { await submitAIAnswer(q.topic_id, isCorrect, q.question, q.real_task_id) } catch {}
    }
    setAnswers(prev => [...prev, { correct: isCorrect }])
  }

  const handleNext = () => {
    if (current + 1 >= questions.length) { setPhase('result') }
    else { setCurrent(c => c + 1); setSelected(null); setSubmitted(false) }
  }

  // ── INTRO ──────────────────────────────────────────────────────────────
  if (phase === 'intro') return (
    <div style={OV}>
      <div style={MD}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 64, marginBottom: 12 }}>🤖</div>
          <h2 style={TT}>Диагностический тест</h2>
          <p style={ST}>
            Перед изучением <strong>{subjectName}</strong> пройди короткий тест.
            Вопросы охватят разные темы и подстроятся под тебя — чем лучше отвечаешь, тем сложнее становятся!
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
          {[
            ['📝', `${TOTAL_QUESTIONS} вопросов`, 'Разные темы'],
            ['🎯', 'Адаптивно', 'Подстраивается под тебя'],
            ['🏆', 'Твой уровень', 'Определим точно'],
          ].map(([ico, t, d], i) => (
            <div key={i} style={{ background: 'var(--bg)', borderRadius: 12, padding: '16px 10px', textAlign: 'center' }}>
              <div style={{ fontSize: 28, marginBottom: 6 }}>{ico}</div>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{t}</div>
              <div style={{ fontSize: 12, color: 'var(--text-light)' }}>{d}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
          <button onClick={onSkip} style={BS}>Пропустить</button>
          <button onClick={startTest} style={BP}>Начать тест →</button>
        </div>
      </div>
    </div>
  )

  // ── LOADING ────────────────────────────────────────────────────────────
  if (phase === 'test' && loadingQ) return (
    <div style={OV}><div style={{ ...MD, textAlign: 'center' }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>🤖</div>
      <p style={{ color: 'var(--text-light)', fontSize: 15 }}>Подбираю вопросы по разным темам {subjectName}...</p>
    </div></div>
  )

  // ── TEST ───────────────────────────────────────────────────────────────
  if (phase === 'test') {
    const q = questions[current]
    if (!q) return null
    const pct = Math.round((current / questions.length) * 100)
    const isCorrect = submitted && selected === q.correct_index
    const correctCount = correctSoFar()

    return (
      <div style={OV}><div style={MD}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-light)' }}>
              Вопрос {current + 1} из {questions.length}
            </span>
            {current > 0 && (
              <span style={{ fontSize: 12, color: 'var(--green)', fontWeight: 700 }}>
                ✓ {correctCount} верно
              </span>
            )}
          </div>
          <button onClick={onSkip} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 20 }}>✕</button>
        </div>

        {/* Progress bar */}
        <div style={{ height: 6, background: 'var(--bg)', borderRadius: 100, marginBottom: 24, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: 'var(--orange)', borderRadius: 100, transition: 'width .5s ease' }} />
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--card-bg)', border: '1.5px solid var(--teal)', borderRadius: 100, padding: '4px 14px', fontSize: 12, fontWeight: 700, color: '#3a8fb5', marginBottom: 16 }}>
          📚 {subjectName}
        </div>

        <div style={{ background: 'var(--bg)', borderRadius: 12, padding: '18px 20px', marginBottom: 20 }}>
          <p style={{ fontSize: 17, fontWeight: 600, fontFamily: 'Manrope', lineHeight: 1.5, margin: 0 }}>{q.question}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
          {Object.entries(q.options).map(([key, text]) => {
            let border = '2px solid transparent', bg = 'var(--bg)', color = 'var(--text)'
            if (submitted) {
              if (key === q.correct_index) { border = '2px solid var(--green)'; bg = '#EDFFF3'; color = '#1a8a3a' }
              else if (key === selected)   { border = '2px solid #ff7675';      bg = '#FFF0EF'; color = '#c0392b' }
            } else if (selected === key) { border = '2px solid var(--orange)'; bg = '#FFF3E8' }
            return (
              <button key={key} onClick={() => !submitted && setSelected(key)}
                style={{ padding: '14px 16px', borderRadius: 10, border, background: bg, color, fontSize: 14, fontWeight: 600, cursor: submitted ? 'default' : 'pointer', textAlign: 'left', transition: 'all .15s', display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(0,0,0,0.06)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, flexShrink: 0 }}>
                  {ANSWER_LABELS[key]}
                </span>
                {text}
              </button>
            )
          })}
        </div>

        {submitted && q.explanation && (
          <div style={{ background: isCorrect ? '#EDFAF3' : '#FFF3E8', border: `2px solid ${isCorrect ? 'var(--green)' : 'var(--orange)'}`, borderRadius: 12, padding: '12px 16px', marginBottom: 16, fontSize: 13 }}>
            <strong>{isCorrect ? '✅ Верно!' : '💡 Разбор:'}</strong>
            <p style={{ margin: '4px 0 0', color: 'var(--text)' }}>{q.explanation}</p>
          </div>
        )}

        {!submitted
          ? <button onClick={handleSubmit} disabled={!selected} style={{ ...BP, opacity: !selected ? 0.4 : 1, cursor: !selected ? 'not-allowed' : 'pointer' }}>Проверить</button>
          : <button onClick={handleNext} style={BP}>{current + 1 >= questions.length ? 'Посмотреть результат →' : 'Следующий вопрос →'}</button>
        }
      </div></div>
    )
  }

  // ── RESULT ─────────────────────────────────────────────────────────────
  if (phase === 'result') {
    const correct = answers.filter(a => a.correct).length
    const pct     = Math.round((correct / Math.max(questions.length, 1)) * 100)
    const level   = getLevel(pct)

    return (
      <div style={OV}><div style={{ ...MD, textAlign: 'center' }}>
        <div style={{ fontSize: 64, marginBottom: 8 }}>{level.icon}</div>
        <h2 style={TT}>Тест пройден!</h2>
        <p style={{ fontSize: 15, color: 'var(--text-light)', marginBottom: 20 }}>
          Правильных ответов: <strong style={{ color: level.color }}>{correct} из {questions.length}</strong>
        </p>

        {/* Score bar */}
        <div style={{ background: 'var(--bg)', borderRadius: 100, height: 14, marginBottom: 24, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: level.color, borderRadius: 100, transition: 'width 1s ease' }} />
        </div>

        {/* Level card */}
        <div style={{ background: 'var(--bg)', borderRadius: 16, padding: '20px 24px', marginBottom: 16, border: `2px solid ${level.color}`, textAlign: 'left' }}>
          <div style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 20, color: level.color, marginBottom: 6 }}>
            Уровень: {level.label}
          </div>
          <p style={{ fontSize: 14, color: 'var(--text)', margin: '0 0 8px' }}>{level.desc}</p>
          <p style={{ fontSize: 13, color: 'var(--text-light)', margin: 0 }}>🤖 {level.recommendation}</p>
        </div>

        <button
          onClick={() => onComplete({ level: level.label, score: pct, correct, total: questions.length })}
          style={BP}
        >
          Начать учиться →
        </button>
      </div></div>
    )
  }

  return null
}

const OV = { position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(45,52,54,.65)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }
const MD = { background: 'white', borderRadius: 24, width: '100%', maxWidth: 580, padding: 36, position: 'relative', maxHeight: '90vh', overflowY: 'auto' }
const TT = { fontFamily: 'Manrope', fontWeight: 800, fontSize: 24, marginBottom: 10 }
const ST = { fontSize: 15, color: 'var(--text-light)', lineHeight: 1.6 }
const BP = { flex: 1, padding: '14px 28px', background: 'var(--orange)', color: 'white', border: 'none', borderRadius: 12, fontFamily: 'Manrope', fontWeight: 700, fontSize: 15, cursor: 'pointer', width: '100%', boxShadow: '0 4px 16px rgba(255,164,91,.35)' }
const BS = { padding: '14px 20px', background: 'var(--bg)', color: 'var(--text)', border: '2px solid var(--card-bg)', borderRadius: 12, fontFamily: 'Manrope', fontWeight: 700, fontSize: 15, cursor: 'pointer' }