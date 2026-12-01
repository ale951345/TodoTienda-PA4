import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto } from '../models/producto';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {

  private readonly apiUrl = 'http://localhost:3000/api/productos';

  constructor(private http: HttpClient) {}

  // Obtener productos
  obtenerProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(
      this.apiUrl,
      { withCredentials: true }
    );
  }

  // Registrar producto
  registrarProducto(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>(
      this.apiUrl,
      producto,
      { withCredentials: true }
    );
  }

  // Actualizar producto
  actualizarProducto(
    id: string,
    producto: Producto
  ): Observable<Producto> {
    return this.http.put<Producto>(
      `${this.apiUrl}/${id}`,
      producto,
      { withCredentials: true }
    );
  }

  // Eliminar producto
  eliminarProducto(id: string): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(
      `${this.apiUrl}/${id}`,
      { withCredentials: true }
    );
  }
}