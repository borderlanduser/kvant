import { Link } from 'react-router-dom'
import Navbar    from '../components/layout/Navbar'
import MascotSVG from '../components/ui/MascotSVG'
import { useFaq } from '../hooks/useFaq'
import { FAQ, SUBJECTS as SUBJ_DATA } from '../data/mockData'
import styles from './LandingPage.module.css'

export default function LandingPage() {
  const { openId, toggle } = useFaq()

  return (
    <>
      <Navbar />

      {/* ── HERO ── */}
      <section className={styles.hero}>
        <div className={styles.blobA} />
        <div className={styles.blobB} />
        <div className={styles.heroInner}>
          <div className={styles.heroContent}>
            <div className={styles.heroBadge}>✦ Персональный ИИ-репетитор для каждого</div>
            <h1 className={styles.heroTitle}>
              Учись в своём<br />
              <span>темпе</span> — с умным<br />
              помощником
            </h1>
            <p className={styles.heroSub}>
              Квант подбирает задания специально для тебя, запоминает, что
              даётся сложно, и помогает двигаться вперёд шаг за шагом.
            </p>
            <div className={styles.heroCta}>
              <Link to="/dashboard" className="btn-primary">🚀 Начать учиться</Link>
              <a href="#how" className="btn-secondary">Как это работает →</a>
            </div>
            <div className={styles.heroStats}>
              <div><strong>7–16</strong><span>лет возраст</span></div>
              <div><strong>8+</strong><span>предметов</span></div>
              <div><strong>100%</strong><span>адаптивно</span></div>
            </div>
          </div>
          <div className={styles.heroVisual}>
            <MascotSVG bubble="Привет! Я Квант, давай учиться!" />
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className={styles.sectionWhite}>
        <div className={styles.inner}>
          <div className="section-label">Как это работает</div>
          <h2 className="section-title">4 шага до твоего личного плана</h2>
          <div className={styles.steps}>
            {[
              { n:'01', ico:'📝', bg:'#FFF3E8', t:'Диагностический тест',   d:'Быстрый тест определяет текущий уровень. Без оценок — просто чтобы понять, с чего начать.' },
              { n:'02', ico:'🧠', bg:'#E8F4FD', t:'ИИ строит траекторию',   d:'Система анализирует результаты и составляет персональный план: что повторить, что изучить.' },
              { n:'03', ico:'⚡', bg:'#E8F8EE', t:'Адаптивные задания',     d:'Каждое задание подобрано именно для тебя. Сделал легко — станет сложнее.' },
              { n:'04', ico:'🏆', bg:'#FFFBEA', t:'Прогресс и награды',     d:'Зарабатывай звёзды, поднимайся по уровням. Каждый ответ приближает к достижению.' },
            ].map(s => (
              <div key={s.n} className={styles.stepCard}>
                <span className={styles.stepNum}>{s.n}</span>
                <div className={styles.stepIcon} style={{ background: s.bg }}>{s.ico}</div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SUBJECTS ── */}
      <section id="subjects" className={styles.sectionDefault}>
        <div className={styles.inner}>
          <div className="section-label">Предметы</div>
          <h2 className="section-title">Выбери, с чего начать</h2>
          <div className={styles.subjectsGrid}>
            {SUBJ_DATA.map(s => (
              <div key={s.id} className={styles.subjectCard}>
                <span style={{ fontSize: 36, display: 'block', marginBottom: 10 }}>{s.icon}</span>
                <span style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 14 }}>{s.name}</span>
              </div>
            ))}
            {[
              { icon: '🌍', name: 'География' },
              { icon: '⚗️', name: 'Химия' },
              { icon: '🏛️', name: 'История' },
              { icon: '🇬🇧', name: 'Английский' },
            ].map(s => (
              <div key={s.name} className={styles.subjectCard}>
                <span style={{ fontSize: 36, display: 'block', marginBottom: 10 }}>{s.icon}</span>
                <span style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 14 }}>{s.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOR PARENTS ── */}
      <section id="parents" className={styles.sectionTinted}>
        <div className={styles.inner}>
          <div className="section-label">Для родителей</div>
          <h2 className="section-title">Видите прогресс ребёнка<br />в реальном времени</h2>
          <div className={styles.parentsGrid}>
            {[
              { ico:'📊', t:'Дашборд прогресса',   d:'Наглядная статистика по каждому предмету: освоенные темы, слабые места, динамика за неделю.' },
              { ico:'🧬', t:'Научная методология',  d:'Алгоритм основан на исследованиях когнитивных наук: spaced repetition, адаптивное тестирование.' },
              { ico:'🔔', t:'Уведомления',          d:'Оповещения о достижениях ребёнка и напоминания, если занятия не проводились несколько дней.' },
              { ico:'🔒', t:'Безопасность данных',  d:'Данные ребёнка хранятся защищённо. Никакой рекламы, никаких сторонних передач.' },
            ].map(c => (
              <div key={c.t} className={styles.parentCard}>
                <div className={styles.parentIco}>{c.ico}</div>
                <h3>{c.t}</h3>
                <p>{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className={styles.faqWrap}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div className="section-label">FAQ</div>
          <h2 className="section-title">Часто задаваемые вопросы</h2>
        </div>
        {FAQ.map(item => (
          <div key={item.id} className={styles.faqItem}>
            <div className={styles.faqQ} onClick={() => toggle(item.id)}>
              {item.q}
              <span className={`${styles.faqToggle} ${openId === item.id ? styles.faqOpen : ''}`}>+</span>
            </div>
            {openId === item.id && <div className={styles.faqA}>{item.a}</div>}
          </div>
        ))}
      </section>

      {/* ── CTA ── */}
      <div className={styles.ctaBanner}>
        <div>
          <h2>Готовы начать?<br />Первый урок — уже сегодня</h2>
          <p>Регистрация занимает 2 минуты. Никаких карточек.</p>
        </div>
        <Link to="/dashboard" className={styles.ctaBtn}>🚀 Начать бесплатно</Link>
      </div>

      {/* ── FOOTER ── */}
      <footer className={styles.footer}>
        <span className={styles.footerLogo}>🤖 Квант</span>
        <span>© 2024 Квант — умный репетитор для каждого школьника</span>
        <span>Дипломный проект · Data Science</span>
      </footer>
    </>
  )
}
