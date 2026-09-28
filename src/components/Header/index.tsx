import { Link } from '@tanstack/react-router'
import logo from '../../assets/icons/logo.svg'
import styles from './styles.module.scss'

export const Header = () => {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.link}>
        <img src={logo} alt="Gym Pulse" />
      </Link>
    </header>
  )
}
