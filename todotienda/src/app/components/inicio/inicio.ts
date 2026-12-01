import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styleUrl: './inicio.css',
  templateUrl: './inicio.html',
})
export class Inicio implements OnInit {

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.verificarSesion().subscribe({
      next: () => {
        // El servicio guarda los datos del usuario en localStorage.
      },
      error: () => {
        this.authService.cerrarSesion();
      }
    });
  }

  get esAdmin(): boolean {
    return this.authService.esAdmin();
  }

}