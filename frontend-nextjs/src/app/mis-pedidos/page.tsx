
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Pedido {
  _id: string;
  productos: {
    nombre: string;
    precio: number;
    cantidad: number;
  }[];
  total: number;
  estado: string;
  createdAt?: string;
}

export default function MisPedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargarPedidos() {
      const token = localStorage.getItem('token');

      if (!token) {
        window.location.href = '/login';
        return;
      }

      try {
        const respuesta = await fetch(
          'http://localhost:3000/api/pedidos/mis-pedidos',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(datos.mensaje || 'No se pudieron cargar tus pedidos.');
        }

        setPedidos(Array.isArray(datos) ? datos : datos.pedidos || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Ocurrió un error al consultar tus pedidos.'
        );
      } finally {
        setCargando(false);
      }
    }

    cargarPedidos();
  }, []);

  return (
    <main style={{
      minHeight: '100vh',
      padding: '40px 20px',
      background: '#f5f7fb',
      fontFamily: 'Arial, sans-serif',
      color: '#20263a'
    }}>
      <div style={{
        maxWidth: '900px',
        margin: '0 auto'
      }}>
        <Link href="/" style={{
          color: '#2563eb',
          textDecoration: 'none',
          fontWeight: 'bold'
        }}>
          ← Volver a la tienda
        </Link>

        <h1 style={{
          color: '#263c78',
          marginTop: '25px'
        }}>
          Mis pedidos
        </h1>

        <p>Consulta el historial de tus compras en TodoTienda.</p>

        {cargando && <p>Cargando tus pedidos...</p>}

        {error && (
          <p style={{ color: '#c62828' }}>{error}</p>
        )}

        {!cargando && !error && pedidos.length === 0 && (
          <p style={{
            marginTop: '25px',
            padding: '25px',
            background: 'white',
            borderRadius: '12px'
          }}>
            Todavía no has realizado ninguna compra.
          </p>
        )}

        {!cargando && pedidos.map((pedido) => (
          <article key={pedido._id} style={{
            background: 'white',
            padding: '22px',
            marginTop: '20px',
            borderRadius: '12px',
            boxShadow: '0 3px 12px rgba(0,0,0,0.08)'
          }}>
            <h3>Pedido: {pedido._id}</h3>

            {pedido.createdAt && (
              <p>
                Fecha: {new Date(pedido.createdAt).toLocaleDateString('es-PE')}
              </p>
            )}

            <h4>Productos:</h4>

            {pedido.productos?.map((producto, indice) => (
              <p key={indice}>
                {producto.nombre} — {producto.cantidad} unidad(es) —
                S/ {(producto.precio * producto.cantidad).toFixed(2)}
              </p>
            ))}

            <p><strong>Total: S/ {pedido.total.toFixed(2)}</strong></p>

            <p>
              Estado: <strong>{pedido.estado}</strong>
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
