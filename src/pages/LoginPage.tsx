import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../api/http'
import loginLogo from '../assets/login-logo.png'
import { useAuth } from '../context/AuthContext'

interface LoginErrors {
  username?: string
  password?: string
  general?: string
}

const SHOW_TEST_CREDENTIALS = true

export function LoginPage() {
  const navigate = useNavigate()
  const { isLoading, login } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [rememberUser, setRememberUser] = useState(false)
  const [errors, setErrors] = useState<LoginErrors>({})

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: LoginErrors = {}
    if (!username.trim()) {
      nextErrors.username = 'Поле обязательно.'
    }
    if (!password.trim()) {
      nextErrors.password = 'Поле обязательно.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    try {
      setErrors({})
      await login({
        username: username.trim(),
        password: password.trim(),
        rememberUser,
      })
      navigate('/products', { replace: true })
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors({
          general: error.message,
        })
        return
      }

      setErrors({
        general: 'Не удалось выполнить вход. Повторите попытку позже.',
      })
    }
  }

  return (
    <main className="screen">
      <header className="top-panel">
        <div className="top-panel__line top-panel__line--dark">Aiti Guru</div>
        <div className="top-panel__line top-panel__line--light">Авторизация (Desktop)</div>
      </header>
      <section className="center-layout">
        <div className="auth-card">
          <div className="auth-logo-wrap">
            <img alt="" aria-hidden="true" className="auth-logo" src={loginLogo} />
          </div>

          <h1 className="auth-title">Добро пожаловать!</h1>
          <p className="auth-subtitle">Пожалуйста, авторизуйтесь.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              Логин
              <input
                autoComplete="username"
                onChange={(event) => setUsername(event.target.value)}
                placeholder="emilys"
                type="text"
                value={username}
              />
              {errors.username ? <span className="field-error">{errors.username}</span> : null}
            </label>

            <label>
              Пароль
              <input
                autoComplete="current-password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="emilyspass"
                type="password"
                value={password}
              />
              {errors.password ? <span className="field-error">{errors.password}</span> : null}
            </label>

            <label className="checkbox-row">
              <input
                checked={rememberUser}
                onChange={(event) => setRememberUser(event.target.checked)}
                type="checkbox"
              />
              Запомнить данные
            </label>

            {errors.general ? <p className="form-error">{errors.general}</p> : null}

            <button className="btn-primary auth-submit" disabled={isLoading} type="submit">
              {isLoading ? 'Входим...' : 'Войти'}
            </button>
          </form>

          <div className="auth-divider" aria-hidden="true">
            <span>или</span>
          </div>

          <p className="auth-footer">
            Нет аккаунта?{' '}
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault()
              }}
            >
              Создать
            </a>
          </p>

          {SHOW_TEST_CREDENTIALS ? (
            <p className="auth-test-credentials">
              Тестовый вход: <span>emilys / emilyspass</span>
            </p>
          ) : null}
        </div>
      </section>
    </main>
  )
}
