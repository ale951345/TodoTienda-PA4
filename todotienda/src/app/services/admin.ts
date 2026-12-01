import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private readonly apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  obtenerEstadisticas(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/admin/estadisticas`,
      { withCredentials: true }
    );
  }

  obtenerPedidos(): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/pedidos`,
      { withCredentials: true }
    );
  }

  actualizarEstadoPedido(id: string, estado: string): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/pedidos/${id}/estado`,
      { estado },
      { withCredentials: true }
    );
  }
}