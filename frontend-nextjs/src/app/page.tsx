
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import { useCarrito, type Producto } from './context/CarritoContext';

interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol: 'admin' | 'usuario';
}

export default function Home() {
  const router = useRouter();

  const {
    carrito,
    total,
    agregarAlCarrito,
    quitarDelCarrito,
    vaciarCarrito
  } = useCarrito();

  const [productos, setProductos] = useState<Producto[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [mensaje, setMensaje] = useState('');
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    fetch('http://localhost:3000/api/productos')
      .then((respuesta) => {
        if (!respuesta.ok) {
          throw new Error('No se pudieron cargar los productos.');
        }
        return respuesta.json();
      })
      .then((datos: Producto[]) => {
        setProductos(datos);
        setError('');
      })
      .catch(() => {
        setError('No se pudo conectar con la tienda.');
      })
      .finally(() => {
        setCargando(false);
      });

    const usuarioGuardado = localStorage.getItem('usuario');

    if (usuarioGuardado) {
      try {
        setUsuario(JSON.parse(usuarioGuardado));
      } catch {
        localStorage.removeItem('usuario');
        localStorage.removeItem('token');
      }
    }
  }, []);

  const categorias = [
    'Todas',
    ...Array.from(new Set(productos.map((p) => p.categoria)))
  ];

  const productosFiltrados = productos.filter((producto) => {
    const coincideNombre = producto.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideCategoria =
      categoria === 'Todas' || producto.categoria === categoria;

    return coincideNombre && coincideCategoria;
  });

  function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
    setMensaje('Has cerrado sesión.');
  }

  async function finalizarCompra() {
    if (!usuario) {
      setMensaje('Primero debes iniciar sesión para realizar tu compra.');
      router.push('/login');
      return;
    }

    if (carrito.length === 0) {
      setMensaje('Tu carrito está vacío.');
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      setUsuario(null);
      setMensaje('Tu sesión ha expirado. Inicia sesión nuevamente.');
      router.push('/login');
      return;
    }

    setProcesando(true);
    setMensaje('');

    const productosPedido = Object.values(
      carrito.reduce((acumulado, producto) => {
        if (!acumulado[producto._id]) {
          acumulado[producto._id] = {
            producto: producto._id,
            cantidad: 0
          };
        }

        acumulado[producto._id].cantidad += 1;
        return acumulado;
      }, {} as Record<string, { producto: string; cantidad: number }>)
    );

    try {
      const respuesta = await fetch('http://localhost:3000/api/pedidos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productos: productosPedido
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo registrar el pedido.');
      }

      vaciarCarrito();

      setMensaje(
        '¡Compra realizada correctamente! Tu pedido se guardó en la base de datos.'
      );
    } catch (err) {
      setMensaje(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al realizar la compra.'
      );
    } finally {
      setProcesando(false);
    }
  }

  return (
    <main className={styles.tienda}>
      <header className={styles.encabezado}>
        <Link href="/" className={styles.logo}>TodoTienda</Link>

        <nav>
          <a href="#productos">Productos</a>
          <a href="#carrito">Mi carrito ({carrito.length})</a>

          {usuario ? (
            <>
              {usuario.rol === 'usuario' && (
                <Link href="/mis-pedidos">Mis pedidos</Link>
              )}

              <span>Hola, {usuario.nombre}</span>

              <button onClick={cerrarSesion}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link href="/login">Iniciar sesión</Link>
          )}
        </nav>
      </header>

      <section className={styles.presentacion}>
        <div>
          <p className={styles.etiqueta}>BIENVENIDO A TODOTIENDA</p>
          <h1>Encuentra lo que necesitas</h1>
          <p>
            Explora nuestros productos de tecnología y encuentra
            tus favoritos.
          </p>
          <a href="#productos" className={styles.botonPrincipal}>
            Ver productos
          </a>
        </div>
      </section>

      <section id="productos" className={styles.catalogo}>
        <h2>Nuestros productos</h2>
        <p>Descubre todos los productos disponibles en nuestra tienda.</p>

        <div className={styles.filtros}>
          <input
            type="text"
            placeholder="Buscar producto..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />

          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            {categorias.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {cargando && <p>Cargando productos...</p>}
        {error && <p className={styles.error}>{error}</p>}

        {!cargando && !error && (
          <div className={styles.grid}>
            {productosFiltrados.map((producto) => (
              <article key={producto._id} className={styles.tarjeta}>
                {producto.imagen ? (
                  <img
                    src={producto.imagen}
                    alt={producto.nombre}
                    className={styles.imagen}
                  />
                ) : (
                  <div className={styles.sinImagen}>
                    Sin imagen disponible
                  </div>
                )}

                <div className={styles.detalles}>
                  <span className={styles.categoria}>
                    {producto.categoria}
                  </span>
                  <h3>{producto.nombre}</h3>
                  <p className={styles.precio}>
                    S/ {producto.precio.toFixed(2)}
                  </p>
                  <button
                    onClick={() => {
                      agregarAlCarrito(producto);
                      setMensaje('');
                    }}
                    className={styles.botonCarrito}
                  >
                    Agregar al carrito
                  </button>
                </div>
              </article>
            ))}

            {productosFiltrados.length === 0 && (
              <p>No se encontraron productos.</p>
            )}
          </div>
        )}
      </section>

      <section id="carrito" className={styles.carrito}>
        <h2>Mi carrito</h2>

        {carrito.length === 0 ? (
          <p>Tu carrito está vacío.</p>
        ) : (
          <>
            {carrito.map((producto, indice) => (
              <div
                key={`${producto._id}-${indice}`}
                className={styles.itemCarrito}
              >
                <span>{producto.nombre}</span>
                <span>S/ {producto.precio.toFixed(2)}</span>
                <button
                  onClick={() => quitarDelCarrito(indice)}
                >
                  Quitar
                </button>
              </div>
            ))}

            <h3>Total: S/ {total.toFixed(2)}</h3>

            <button
              onClick={finalizarCompra}
              disabled={procesando}
            >
              {procesando ? 'Procesando...' : 'Finalizar compra'}
            </button>
          </>
        )}

        {mensaje && <p>{mensaje}</p>}
      </section>

      <footer className={styles.pie}>
        <p>© 2026 TodoTienda. Todos los derechos reservados.</p>
      </footer>
    </main>
  );
}
