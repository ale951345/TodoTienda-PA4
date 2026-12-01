'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './registro.module.css';

export default function RegistroPage() {
  const router = useRouter();

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function registrarUsuario(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMensaje('');
    setError('');
    setCargando(true);

    try {
      const respuesta = await fetch(
        'http://localhost:3000/api/auth/registro',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ nombre, correo, password })
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo crear la cuenta.');
      }

      setMensaje('¡Cuenta creada correctamente! Ahora puedes iniciar sesión.');

      setTimeout(() => {
        router.push('/login');
      }, 1200);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo crear la cuenta.'
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className={styles.contenedor}>
      <section className={styles.registro}>
        <h1>Crear cuenta</h1>

        <p className={styles.descripcion}>
          Regístrate para comprar en TodoTienda.
        </p>

        <form onSubmit={registrarUsuario}>
          <label htmlFor="nombre">Nombre completo</label>
          <input
            id="nombre"
            type="text"
            placeholder="Ingresa tu nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />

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
            placeholder="Crea una contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          <button type="submit" disabled={cargando}>
            {cargando ? 'Registrando...' : 'Crear cuenta'}
          </button>
        </form>

        {mensaje && <p className={styles.mensaje}>{mensaje}</p>}
        {error && <p className={styles.error}>{error}</p>}

        <p className={styles.login}>
          ¿Ya tienes una cuenta?{' '}
          <Link href="/login">Inicia sesión aquí</Link>
        </p>

        <Link href="/" className={styles.volver}>
          Volver a la tienda
        </Link>
      </section>
    </main>
  );
}