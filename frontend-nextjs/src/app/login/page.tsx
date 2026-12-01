'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './login.module.css';

export default function LoginPage() {
  const router = useRouter();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function iniciarSesion(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMensaje('');
    setError('');
    setCargando(true);

    try {
      const respuesta = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ correo, password })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo iniciar sesión.');
      }

      if (datos.usuario.rol === 'admin') {
        // Eliminar posibles datos de una sesión anterior en Next.js.
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');

        setMensaje('¡Inicio de sesión exitoso! Dirigiendo al panel administrativo...');

        // La cookie compartida permitirá que Angular reconozca la sesión.
        setTimeout(() => {
          window.location.href = 'http://localhost:4200/panel-admin';
        }, 800);

        return;
      }

      // Guardar la sesión del cliente en Next.js.
      localStorage.setItem('token', datos.token);
      localStorage.setItem('usuario', JSON.stringify(datos.usuario));

      setMensaje('¡Inicio de sesión exitoso!');

      setTimeout(() => {
        router.push('/');
      }, 800);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo iniciar sesión.'
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className={styles.contenedor}>
      <section className={styles.login}>
        <h1>Iniciar sesión</h1>

        <p className={styles.descripcion}>
          Ingresa tus datos para acceder a TodoTienda.
        </p>

        <form onSubmit={iniciarSesion}>
          <label htmlFor="correo">Correo electrónico</label>
          <input
            id="correo"
            type="email"
            placeholder="Ingresa tu correo"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />

          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            placeholder="Ingresa tu contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={cargando}>
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        {mensaje && (
          <p className={styles.mensaje}>{mensaje}</p>
        )}

        {error && (
          <p className={styles.error}>{error}</p>
        )}

        <p className={styles.registro}>
          ¿No tienes una cuenta?{' '}
          <Link href="/registro">Regístrate aquí</Link>
        </p>

        <Link href="/" className={styles.volver}>
          Volver a la tienda
        </Link>
      </section>
    </main>
  );
}