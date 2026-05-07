import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  email = '';
  password = '';
  tokenMFA = '';

  errorMensaje = '';
  requiereSetupMFA = false;
  requiereMFA = false;
  qrUrl = '';
  usuarioId: number | null = null;

  constructor(private authService: AuthService, private router: Router) {}

  onLogin(): void {
    this.errorMensaje = '';
    this.authService.loginBasico({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        this.usuarioId = res.usuarioId;
        if (res.requiereSetupMFA) {
          this.requiereSetupMFA = true;
          this.qrUrl = res.qrUrl;
        } else if (res.requiereMFA) {
          this.requiereMFA = true;
        }
      },
      error: (err) => {
        this.errorMensaje = err.error?.mensaje || 'Error al iniciar sesión. Verifica tus credenciales.';
      }
    });
  }

  onVerificarMFA(): void {
    if (!this.usuarioId || !this.tokenMFA) return;
    this.errorMensaje = '';
    this.authService.verificarMfa({ usuarioId: this.usuarioId, tokenMFA: this.tokenMFA }).subscribe({
      next: (res) => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.errorMensaje = err.error?.mensaje || 'Código MFA incorrecto o expirado.';
      }
    });
  }
}