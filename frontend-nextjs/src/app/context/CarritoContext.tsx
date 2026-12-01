
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode
} from 'react';

export interface Producto {
  _id: string;
  nombre: string;
  precio: number;
  categoria: string;
  imagen: string;
}

interface CarritoContextType {
  carrito: Producto[];
  total: number;
  agregarAlCarrito: (producto: Producto) => void;
  quitarDelCarrito: (indice: number) => void;
  vaciarCarrito: () => void;
}

const CarritoContext = createContext<CarritoContextType | undefined>(
  undefined
);

export function CarritoProvider({ children }: { children: ReactNode }) {
  const [carrito, setCarrito] = useState<Producto[]>([]);
  const [cargado, setCargado] = useState(false);

  // Recuperar el carrito guardado
  useEffect(() => {
    try {
      const carritoGuardado = localStorage.getItem('todotienda_carrito');

      if (carritoGuardado) {
        const datos = JSON.parse(carritoGuardado);

        if (Array.isArray(datos)) {
          setCarrito(datos);
        }
      }
    } catch {
      localStorage.removeItem('todotienda_carrito');
    }

    setCargado(true);
  }, []);

  // Guardar los cambios del carrito
  useEffect(() => {
    if (cargado) {
      localStorage.setItem(
        'todotienda_carrito',
        JSON.stringify(carrito)
      );
    }
  }, [carrito, cargado]);

  function agregarAlCarrito(producto: Producto) {
    setCarrito((actual) => [...actual, producto]);
  }

  function quitarDelCarrito(indice: number) {
    setCarrito((actual) => actual.filter((_, i) => i !== indice));
  }

  function vaciarCarrito() {
    setCarrito([]);
  }

  const total = carrito.reduce(
    (suma, producto) => suma + producto.precio,
    0
  );

  const valor = useMemo(
    () => ({
      carrito,
      total,
      agregarAlCarrito,
      quitarDelCarrito,
      vaciarCarrito
    }),
    [carrito, total]
  );

  return (
    <CarritoContext.Provider value={valor}>
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito() {
  const contexto = useContext(CarritoContext);

  if (!contexto) {
    throw new Error(
      'useCarrito debe utilizarse dentro de CarritoProvider.'
    );
  }

  return contexto;
}
