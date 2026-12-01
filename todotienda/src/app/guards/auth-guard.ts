import { inject } from '@angular/core';
import {
  CanActivateFn,
  Router
} from '@angular/router';
import { AuthService } from '../services/auth';
import { map, catchError, of } from 'rxjs';

export const authGuard: CanActivateFn = () => {

  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.verificarSesion().pipe(

    map((respuesta) => {

      if (respuesta.autenticado && respuesta.usuario.rol === 'admin') {
        return true;
      }

      authService.cerrarSesion();

      return router.createUrlTree(['/']);

    }),

    catchError(() => {

      authService.cerrarSesion();

      return of(router.createUrlTree(['/login']));

    })

  );
};