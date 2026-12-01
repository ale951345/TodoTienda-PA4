import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol: 'admin' | 'usuario';
}

interface RespuestaAuth {
  mensaje: string;
  token: string;
  usuario: Usuario;
}

interface RespuestaSesion {
  autenticado: boolean;
  usuario: Usuario;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = 'http://localhost:3000/api/auth';

  constructor(private http: HttpClient) {}

  registrar(datos: {
    nombre: string;
    correo: string;
    password: string;
  }): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(
      `${this.apiUrl}/registro`,
      datos
    );
  }

  // Iniciar sesión y recibir la cookie del backend
  login(datos: {
    correo: string;
    password: string;
  }): Observable<RespuestaAuth> {
    return this.http.post<RespuestaAuth>(
      `${this.apiUrl}/login`,
      datos,
      { withCredentials: true }
    );
  }

  guardarSesion(respuesta: RespuestaAuth): void {
    localStorage.setItem('token', respuesta.token);
    localStorage.setItem('usuario', JSON.stringify(respuesta.usuario));
  }

  // Comprobar la sesión mediante la cookie compartida
  verificarSesion(): Observable<RespuestaSesion> {
    return this.http.get<RespuestaSesion>(
      `${this.apiUrl}/sesion`,
      { withCredentials: true }
    ).pipe(
      tap((respuesta) => {
        localStorage.setItem(
          'usuario',
          JSON.stringify(respuesta.usuario)
        );
      })
    );
  }

  obtenerToken(): string | null {
    return localStorage.getItem('token');
  }

  obtenerUsuario(): Usuario | null {
    const usuario = localStorage.getItem('usuario');

    return usuario ? JSON.parse(usuario) : null;
  }

  // Cierre de sesión en el backend y eliminación de la cookie
  cerrarSesionServidor(): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(
      `${this.apiUrl}/logout`,
      {},
      { withCredentials: true }
    ).pipe(
      tap(() => {
        this.cerrarSesion();
      })
    );
  }

  // Eliminar los datos locales
  cerrarSesion(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  }

  estaAutenticado(): boolean {
    return !!this.obtenerToken() || !!this.obtenerUsuario();
  }

  esAdmin(): boolean {
    return this.obtenerUsuario()?.rol === 'admin';
  }
}