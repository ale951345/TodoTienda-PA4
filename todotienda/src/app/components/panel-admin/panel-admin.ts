import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminService } from '../../services/admin';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-panel-admin',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './panel-admin.html',
  styleUrl: './panel-admin.css'
})
export class PanelAdminComponent implements OnInit {

  estadisticas = {
    usuarios: 0,
    productos: 0,
    pedidos: 0
  };

  pedidos: any[] = [];
  mensaje = '';
  error = '';

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarEstadisticas();
    this.cargarPedidos();
  }

  cargarEstadisticas(): void {
    this.adminService.obtenerEstadisticas().subscribe({
      next: (datos) => {
        this.estadisticas = datos;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'No se pudieron cargar las estadísticas.';
      }
    });
  }

  cargarPedidos(): void {
    this.adminService.obtenerPedidos().subscribe({
      next: (datos) => {
        this.pedidos = datos;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'No se pudieron cargar los pedidos.';
      }
    });
  }

  cambiarEstado(id: string, estado: string): void {
    this.adminService.actualizarEstadoPedido(id, estado).subscribe({
      next: () => {
        this.mensaje = 'Estado del pedido actualizado.';
        this.error = '';
        this.cargarPedidos();
      },
      error: () => {
        this.error = 'No se pudo actualizar el pedido.';
        this.mensaje = '';
      }
    });
  }

  cerrarSesion(): void {
    this.authService.cerrarSesionServidor().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        this.authService.cerrarSesion();
        this.router.navigate(['/login']);
      }
    });
  }
}