// ─── Полная структура предметов → темы → уроки ───────────────────────────────
export const CURRICULUM = {
  math: {
    id: 'math', icon: '🔢', name: 'Математика', color: 'var(--orange)', bg: '#FFF3E8',
    topics: [
      {
        id: 'fractions', title: 'Дроби', progress: 87, unlocked: true,
        lessons: [
          {
            id: 'fractions-1', title: 'Что такое дробь?', type: 'video',
            duration: '8 мин', xp: 30,
            video: { platform: 'youtube', id: 'HkfgSHsHCKo' },
            theory: 'Дробь — это запись вида a/b, где a — числитель, b — знаменатель (b ≠ 0). Дробь показывает, сколько равных частей взято от целого.',
            tasks: [
              { id:'t1', q:'Сколько четвертей в целом?', answers:['2','3','4','8'], correct:2 },
              { id:'t2', q:'Числитель дроби 3/7 равен:', answers:['7','3','10','4'], correct:1 },
              { id:'t3', q:'Какая дробь равна 0.5?', answers:['1/3','2/3','1/2','3/4'], correct:2 },
            ],
          },
          {
            id: 'fractions-2', title: 'Сложение дробей', type: 'video',
            duration: '10 мин', xp: 40,
            video: { platform: 'youtube', id: 'uMp8dMaRlGg' },
            theory: 'Дроби с одинаковыми знаменателями складываются по правилу: a/c + b/c = (a+b)/c. При разных знаменателях нужно привести к общему.',
            tasks: [
              { id:'t1', q:'1/4 + 2/4 = ?', answers:['3/8','3/4','1/2','2/4'], correct:1 },
              { id:'t2', q:'1/2 + 1/4 = ?', answers:['2/6','2/8','3/4','1/3'], correct:2 },
            ],
          },
        ],
      },
      {
        id: 'equations', title: 'Уравнения', progress: 64, unlocked: true,
        lessons: [
          {
            id: 'eq-1', title: 'Линейные уравнения', type: 'video',
            duration: '12 мин', xp: 50,
            video: { platform: 'youtube', id: 'l3XzepN03KQ' },
            theory: 'Линейное уравнение — уравнение вида ax + b = c. Решается переносом слагаемых и делением обеих частей на коэффициент.',
            tasks: [
              { id:'t1', q:'Реши: 2x + 7 = 19', answers:['x = 4','x = 6','x = 8','x = 12'], correct:1 },
              { id:'t2', q:'Реши: 3x - 6 = 9', answers:['x = 1','x = 3','x = 5','x = 7'], correct:2 },
              { id:'t3', q:'Реши: x/2 = 8', answers:['x = 4','x = 16','x = 10','x = 6'], correct:1 },
            ],
          },
          {
            id: 'eq-2', title: 'Уравнения с двумя переменными', type: 'video',
            duration: '14 мин', xp: 60,
            video: { platform: 'youtube', id: 'SkF5dCbr35Q' },
            theory: 'Уравнение с двумя переменными имеет бесконечно много решений. Каждое решение — пара чисел (x, y), удовлетворяющая уравнению.',
            tasks: [
              { id:'t1', q:'При x=2 в уравнении y=3x-1, y=?', answers:['3','4','5','6'], correct:2 },
            ],
          },
        ],
      },
      {
        id: 'geometry', title: 'Геометрия', progress: 42, unlocked: true,
        lessons: [
          {
            id: 'geo-1', title: 'Площадь фигур', type: 'video',
            duration: '10 мин', xp: 40,
            video: { platform: 'youtube', id: 'Yjl7_V8KmAk' },
            theory: 'Площадь прямоугольника S = a × b. Площадь треугольника S = (a × h) / 2.',
            tasks: [
              { id:'t1', q:'Площадь прямоугольника 4×6 = ?', answers:['10','20','24','12'], correct:2 },
              { id:'t2', q:'Площадь квадрата со стороной 5 = ?', answers:['10','20','25','15'], correct:2 },
            ],
          },
        ],
      },
      {
        id: 'percent', title: 'Проценты', progress: 29, unlocked: false,
        lessons: [
          {
            id: 'pct-1', title: 'Что такое процент?', type: 'video',
            duration: '8 мин', xp: 30,
            video: { platform: 'youtube', id: 'yFCpGNALUDA' },
            theory: '1% = 1/100 часть от числа. Чтобы найти p% от числа N: N × p / 100.',
            tasks: [
              { id:'t1', q:'10% от 200 = ?', answers:['2','20','200','10'], correct:1 },
              { id:'t2', q:'50% от 80 = ?', answers:['8','40','4','80'], correct:1 },
            ],
          },
        ],
      },
    ],
  },

  russian: {
    id: 'russian', icon: '📖', name: 'Русский язык', color: 'var(--teal-dark)', bg: '#E8F4FD',
    topics: [
      {
        id: 'prefixes', title: 'Приставки', progress: 81, unlocked: true,
        lessons: [
          {
            id: 'pref-1', title: 'Приставки на з/с', type: 'video',
            duration: '9 мин', xp: 35,
            video: { platform: 'youtube', id: 'OuZiUMVIcFk' },
            theory: 'Приставки раз-/рас-, без-/бес-, воз-/вос-, из-/ис- пишутся с З перед звонкими согласными и с С перед глухими.',
            tasks: [
              { id:'t1', q:'Ра__бить: з или с?', answers:['з (разбить)','с (расбить)'], correct:0 },
              { id:'t2', q:'Бе__покойный: з или с?', answers:['з (безпокойный)','с (беспокойный)'], correct:1 },
            ],
          },
        ],
      },
      {
        id: 'syntax', title: 'Синтаксис', progress: 70, unlocked: true,
        lessons: [
          {
            id: 'syn-1', title: 'Члены предложения', type: 'video',
            duration: '11 мин', xp: 45,
            video: { platform: 'youtube', id: 'VjWjPsVoiME' },
            theory: 'Подлежащее — главный член предложения, отвечает на вопросы кто? что? Сказуемое — что делает? каков? кто такой?',
            tasks: [
              { id:'t1', q:'«Кот спит» — подлежащее:', answers:['спит','кот','нет подлежащего'], correct:1 },
            ],
          },
        ],
      },
    ],
  },

  biology: {
    id: 'biology', icon: '🧬', name: 'Биология', color: 'var(--green)', bg: '#E8F8EE',
    topics: [
      {
        id: 'cell', title: 'Клеточное строение', progress: 38, unlocked: true,
        lessons: [
          {
            id: 'cell-1', title: 'Строение клетки', type: 'video',
            duration: '10 мин', xp: 40,
            video: { platform: 'youtube', id: 'URUJD5NEXC8' },
            theory: 'Клетка — основная структурная единица живого. Состоит из клеточной мембраны, цитоплазмы, ядра. Растительная клетка имеет клеточную стенку и хлоропласты.',
            tasks: [
              { id:'t1', q:'Чего нет в животной клетке?', answers:['Ядра','Клеточной стенки','Митохондрий','Мембраны'], correct:1 },
              { id:'t2', q:'Где хранится ДНК?', answers:['Митохондрия','Ядро','Цитоплазма','Мембрана'], correct:1 },
            ],
          },
        ],
      },
      {
        id: 'ecosystems', title: 'Экосистемы', progress: 75, unlocked: true,
        lessons: [
          {
            id: 'eco-1', title: 'Пищевые цепи', type: 'video',
            duration: '9 мин', xp: 35,
            video: { platform: 'youtube', id: 'ZOcSXmJtHs8' },
            theory: 'Пищевая цепь — последовательность организмов, в которой каждый является пищей для следующего. Начинается с продуцентов (растений).',
            tasks: [
              { id:'t1', q:'Кто начинает пищевую цепь?', answers:['Хищники','Продуценты','Паразиты','Грибы'], correct:1 },
            ],
          },
        ],
      },
    ],
  },

  physics: {
    id: 'physics', icon: '⚡', name: 'Физика', color: 'var(--yellow)', bg: '#FFFBEA',
    topics: [
      {
        id: 'mechanics', title: 'Механика', progress: 22, unlocked: true,
        lessons: [
          {
            id: 'mech-1', title: 'Законы Ньютона', type: 'video',
            duration: '13 мин', xp: 55,
            video: { platform: 'youtube', id: 'kKKM8Y-u7ds' },
            theory: '1-й закон: тело покоится или движется равномерно, пока на него не действует сила. 2-й закон: F = ma. 3-й закон: действие равно противодействию.',
            tasks: [
              { id:'t1', q:'F = ma — это ... закон Ньютона', answers:['Первый','Второй','Третий','Нулевой'], correct:1 },
              { id:'t2', q:'Сила 10 Н, масса 2 кг. Ускорение = ?', answers:['5 м/с²','20 м/с²','12 м/с²','8 м/с²'], correct:0 },
            ],
          },
        ],
      },
      { id: 'electricity', title: 'Электричество', progress: 0,  unlocked: false, lessons: [] },
      { id: 'thermo',      title: 'Термодинамика', progress: 0,  unlocked: false, lessons: [] },
    ],
  },

  history: {
    id: 'history', icon: '🏛️', name: 'История', color: '#a29bfe', bg: '#F0EFFF',
    topics: [
      {
        id: 'ancient', title: 'Древний мир', progress: 0, unlocked: true,
        lessons: [
          {
            id: 'anc-1', title: 'Древняя Греция', type: 'video',
            duration: '11 мин', xp: 45,
            video: { platform: 'youtube', id: 'vcXCLcEoYts' },
            theory: 'Древняя Греция — колыбель европейской цивилизации. Демократия, философия, Олимпийские игры — всё это зародилось здесь.',
            tasks: [
              { id:'t1', q:'Где зародилась демократия?', answers:['Рим','Афины','Спарта','Египет'], correct:1 },
            ],
          },
        ],
      },
    ],
  },

  english: {
    id: 'english', icon: '🇬🇧', name: 'Английский', color: '#fd79a8', bg: '#FFF0F5',
    topics: [
      {
        id: 'grammar', title: 'Грамматика', progress: 0, unlocked: true,
        lessons: [
          {
            id: 'gram-1', title: 'Present Simple', type: 'video',
            duration: '10 мин', xp: 40,
            video: { platform: 'youtube', id: 'fGJPkXefjms' },
            theory: 'Present Simple используется для регулярных действий и фактов. Структура: Subject + V(s/es) для he/she/it.',
            tasks: [
              { id:'t1', q:'She ___ to school every day.', answers:['go','goes','going','went'], correct:1 },
              { id:'t2', q:'I ___ English.', answers:['speaks','speaking','speak','spoke'], correct:2 },
            ],
          },
        ],
      },
    ],
  },
}

// Плоский список предметов для списков
export const SUBJECTS = Object.values(CURRICULUM).map(s => ({
  id: s.id, icon: s.icon, name: s.name, color: s.color, bg: s.bg,
  progress: Math.round(
    s.topics.reduce((sum, t) => sum + t.progress, 0) / s.topics.length
  ),
  topic: s.topics.find(t => t.progress > 0 && t.progress < 100)?.title
      || s.topics[0]?.title
      || '',
}))

// ─── Stats ────────────────────────────────────────────────────────────────────
export const STATS = [
  { icon: '🔥', value: '7',     label: 'Дней подряд',    delta: '↑ +1 сегодня',    bg: '#FFF3E8', positive: true },
  { icon: '⭐', value: '1 240', label: 'Очков опыта',    delta: '↑ +80 за неделю', bg: '#E8F4FD', positive: true },
  { icon: '✅', value: '47',    label: 'Заданий решено',  delta: '↑ +8 за неделю',  bg: '#E8F8EE', positive: true },
]

// ─── Achievements ─────────────────────────────────────────────────────────────
export const ACHIEVEMENTS = [
  { id: 1, icon: '🎯', name: 'Первые шаги',    desc: 'Реши первое задание',     unlocked: true  },
  { id: 2, icon: '🔥', name: 'Неделя подряд',  desc: '7 дней без пропусков',    unlocked: true  },
  { id: 3, icon: '🔢', name: 'Юный математик', desc: '50% в математике',         unlocked: true  },
  { id: 4, icon: '🏆', name: 'Месяц подряд',   desc: '30 дней подряд',           unlocked: false },
  { id: 5, icon: '⚡', name: 'Скорострел',     desc: '10 заданий за час',        unlocked: false },
  { id: 6, icon: '💯', name: 'Перфекционист',  desc: '5 раз подряд без ошибок',  unlocked: false },
  { id: 7, icon: '📚', name: 'Полиглот',       desc: '3 предмета одновременно',  unlocked: false },
  { id: 8, icon: '🌟', name: 'Звезда',         desc: 'Набери 2000 XP',           unlocked: false },
]

// ─── Adaptive recommendations (имитация ML) ───────────────────────────────────
export function getRecommendations(curriculum) {
  const recs = []
  Object.values(curriculum).forEach(subject => {
    subject.topics.forEach(topic => {
      if (!topic.unlocked) return
      topic.lessons.forEach(lesson => {
        if (topic.progress < 40) {
          recs.push({ ...lesson, subjectName: subject.name, subjectId: subject.id,
            type: 'repeat', reason: 'Нужно повторить' })
        } else if (topic.progress >= 40 && topic.progress < 80) {
          recs.push({ ...lesson, subjectName: subject.name, subjectId: subject.id,
            type: 'new', reason: 'Продолжить изучение' })
        } else {
          recs.push({ ...lesson, subjectName: subject.name, subjectId: subject.id,
            type: 'hard', reason: 'Вызов — почти освоено' })
        }
      })
    })
  })
  // shuffle + top 3
  return recs.sort(() => Math.random() - 0.5).slice(0, 3).map((r, i) => ({
    ...r, id: i + 1, stars: r.type === 'hard' ? 3 : r.type === 'new' ? 2 : 3,
    time: r.duration, count: r.tasks?.length || 3, subject: r.subjectName,
  }))
}

export const TASKS = getRecommendations(CURRICULUM)

// ─── Weekly activity ──────────────────────────────────────────────────────────
export const WEEK_DATA = [
  { day: 'Пн', math: 3, ru: 2, bio: 0 },
  { day: 'Вт', math: 5, ru: 1, bio: 2 },
  { day: 'Ср', math: 2, ru: 3, bio: 1 },
  { day: 'Чт', math: 4, ru: 0, bio: 3 },
  { day: 'Пт', math: 6, ru: 2, bio: 1, isToday: true },
  { day: 'Сб', math: 3, ru: 4, bio: 2 },
  { day: 'Вс', math: 2, ru: 1, bio: 0 },
]

// ─── FAQ ──────────────────────────────────────────────────────────────────────
export const FAQ = [
  { id:1, q:'Для какого возраста подходит платформа?', a:'Квант разработан для школьников от 7 до 16 лет. Интерфейс адаптируется: для младших — крупнее шрифты, для старших — сложнее задания.' },
  { id:2, q:'Как ИИ подбирает задания?',               a:'Система анализирует историю ответов: скорость, количество попыток, паттерны ошибок. ML-модель выбирает задание с подходящей сложностью.' },
  { id:3, q:'Это бесплатно?',                          a:'Базовый доступ — бесплатно. Включает все предметы и адаптивные функции. Расширенный план открывает аналитику для родителей.' },
  { id:4, q:'Заменит ли это школу или репетитора?',    a:'Квант — дополнение, а не замена. Идеально для самостоятельной подготовки и ликвидации пробелов.' },
]
// Полный массив вопросов для всех уроков
export const LESSON_QUESTION = [
  // Математика - Дроби (fractions-1)
  {
    id: 1,
    lessonId: 'fractions-1',
    question: "Сколько четвертей в целом?",
    options: ["2", "3", "4", "8"],
    correctAnswer: 2,
    explanation: "В целом 4 четверти, так как 4/4 = 1"
  },
  {
    id: 2,
    lessonId: 'fractions-1',
    question: "Числитель дроби 3/7 равен:",
    options: ["7", "3", "10", "4"],
    correctAnswer: 1,
    explanation: "Числитель — верхнее число дроби, в данном случае 3"
  },
  {
    id: 3,
    lessonId: 'fractions-1',
    question: "Какая дробь равна 0.5?",
    options: ["1/3", "2/3", "1/2", "3/4"],
    correctAnswer: 2,
    explanation: "1/2 = 0.5, так как 1 ÷ 2 = 0.5"
  },

  // Математика - Дроби (fractions-2)
  {
    id: 4,
    lessonId: 'fractions-2',
    question: "1/4 + 2/4 = ?",
    options: ["3/8", "3/4", "1/2", "2/4"],
    correctAnswer: 1,
    explanation: "Складываем числители: 1+2=3, знаменатель остается 4"
  },
  {
    id: 5,
    lessonId: 'fractions-2',
    question: "1/2 + 1/4 = ?",
    options: ["2/6", "2/8", "3/4", "1/3"],
    correctAnswer: 2,
    explanation: "Приводим к общему знаменателю: 2/4 + 1/4 = 3/4"
  },

  // Математика - Уравнения (eq-1)
  {
    id: 6,
    lessonId: 'eq-1',
    question: "Реши: 2x + 7 = 19",
    options: ["x = 4", "x = 6", "x = 8", "x = 12"],
    correctAnswer: 1,
    explanation: "2x = 19 - 7 = 12, x = 12 ÷ 2 = 6"
  },
  {
    id: 7,
    lessonId: 'eq-1',
    question: "Реши: 3x - 6 = 9",
    options: ["x = 1", "x = 3", "x = 5", "x = 7"],
    correctAnswer: 2,
    explanation: "3x = 9 + 6 = 15, x = 15 ÷ 3 = 5"
  },
  {
    id: 8,
    lessonId: 'eq-1',
    question: "Реши: x/2 = 8",
    options: ["x = 4", "x = 16", "x = 10", "x = 6"],
    correctAnswer: 1,
    explanation: "x = 8 × 2 = 16"
  },

  // Математика - Уравнения с двумя переменными (eq-2)
  {
    id: 9,
    lessonId: 'eq-2',
    question: "При x=2 в уравнении y=3x-1, y=?",
    options: ["3", "4", "5", "6"],
    correctAnswer: 2,
    explanation: "y = 3×2 - 1 = 6 - 1 = 5"
  },

  // Математика - Геометрия (geo-1)
  {
    id: 10,
    lessonId: 'geo-1',
    question: "Площадь прямоугольника 4×6 = ?",
    options: ["10", "20", "24", "12"],
    correctAnswer: 2,
    explanation: "Площадь прямоугольника = длина × ширина = 4 × 6 = 24"
  },
  {
    id: 11,
    lessonId: 'geo-1',
    question: "Площадь квадрата со стороной 5 = ?",
    options: ["10", "20", "25", "15"],
    correctAnswer: 2,
    explanation: "Площадь квадрата = сторона² = 5² = 25"
  },

  // Математика - Проценты (pct-1)
  {
    id: 12,
    lessonId: 'pct-1',
    question: "10% от 200 = ?",
    options: ["2", "20", "200", "10"],
    correctAnswer: 1,
    explanation: "10% от 200 = 200 × 0.1 = 20"
  },
  {
    id: 13,
    lessonId: 'pct-1',
    question: "50% от 80 = ?",
    options: ["8", "40", "4", "80"],
    correctAnswer: 1,
    explanation: "50% от 80 = 80 × 0.5 = 40"
  },

  // Русский язык - Приставки (pref-1)
  {
    id: 14,
    lessonId: 'pref-1',
    question: "Ра__бить: з или с?",
    options: ["з (разбить)", "с (расбить)"],
    correctAnswer: 0,
    explanation: "Перед звонким согласным 'б' пишем приставку раз-"
  },
  {
    id: 15,
    lessonId: 'pref-1',
    question: "Бе__покойный: з или с?",
    options: ["з (безпокойный)", "с (беспокойный)"],
    correctAnswer: 1,
    explanation: "Перед глухим согласным 'п' пишем приставку бес-"
  },

  // Русский язык - Синтаксис (syn-1)
  {
    id: 16,
    lessonId: 'syn-1',
    question: "«Кот спит» — подлежащее:",
    options: ["спит", "кот", "нет подлежащего"],
    correctAnswer: 1,
    explanation: "Подлежащее отвечает на вопрос кто? что? — кот"
  },

  // Биология - Клетка (cell-1)
  {
    id: 17,
    lessonId: 'cell-1',
    question: "Чего нет в животной клетке?",
    options: ["Ядра", "Клеточной стенки", "Митохондрий", "Мембраны"],
    correctAnswer: 1,
    explanation: "Клеточная стенка есть только у растений, грибов и бактерий"
  },
  {
    id: 18,
    lessonId: 'cell-1',
    question: "Где хранится ДНК?",
    options: ["Митохондрия", "Ядро", "Цитоплазма", "Мембрана"],
    correctAnswer: 1,
    explanation: "ДНК хранится в ядре клетки"
  },

  // Биология - Экосистемы (eco-1)
  {
    id: 19,
    lessonId: 'eco-1',
    question: "Кто начинает пищевую цепь?",
    options: ["Хищники", "Продуценты", "Паразиты", "Грибы"],
    correctAnswer: 1,
    explanation: "Продуценты (растения) создают органическое вещество из неорганического"
  },

  // Физика - Механика (mech-1)
  {
    id: 20,
    lessonId: 'mech-1',
    question: "F = ma — это ... закон Ньютона",
    options: ["Первый", "Второй", "Третий", "Нулевой"],
    correctAnswer: 1,
    explanation: "Второй закон Ньютона: сила = масса × ускорение"
  },
  {
    id: 21,
    lessonId: 'mech-1',
    question: "Сила 10 Н, масса 2 кг. Ускорение = ?",
    options: ["5 м/с²", "20 м/с²", "12 м/с²", "8 м/с²"],
    correctAnswer: 0,
    explanation: "a = F/m = 10/2 = 5 м/с²"
  },

  // История - Древняя Греция (anc-1)
  {
    id: 22,
    lessonId: 'anc-1',
    question: "Где зародилась демократия?",
    options: ["Рим", "Афины", "Спарта", "Египет"],
    correctAnswer: 1,
    explanation: "Демократия зародилась в Древних Афинах"
  },

  // Английский - Present Simple (gram-1)
  {
    id: 23,
    lessonId: 'gram-1',
    question: "She ___ to school every day.",
    options: ["go", "goes", "going", "went"],
    correctAnswer: 1,
    explanation: "С местоимением She используем goes"
  },
  {
    id: 24,
    lessonId: 'gram-1',
    question: "I ___ English.",
    options: ["speaks", "speaking", "speak", "spoke"],
    correctAnswer: 2,
    explanation: "С I используем speak без окончания"
  }
];
