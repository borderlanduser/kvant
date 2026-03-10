import { Link } from 'react-router-dom'
import styles from './Navbar.module.css'

/** Presenter: навигационная панель лендинга. */
export default function Navbar() {
  return (
    <nav className={styles.nav}>
      <Link to="/" className={styles.logo}>
        <span className={styles.logoDot}>🤖</span>
        Квант
      </Link>
      <div className={styles.links}>
        <a href="#how">Как это работает</a>
        <a href="#subjects">Предметы</a>
        <a href="#parents">Родителям</a>
        <Link to="/dashboard" className={styles.btnNav}>Войти в кабинет →</Link>
      </div>
    </nav>
  )
}
