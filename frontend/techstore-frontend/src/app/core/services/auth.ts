import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common'; // <-- Importamos esto

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private isBrowser: boolean;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object 
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  loginBasico(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials);
  }

  verificarMfa(data: { usuarioId: number; tokenMFA: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-mfa`, data).pipe(
      tap((response: any) => {
        if (response.token) {
          this.guardarToken(response.token);
        }
      })
    );
  }

  registrarUsuario(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData);
  }

  crearRol(rolData: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/roles`, rolData);
  }

  guardarToken(token: string): void {
    if (this.isBrowser) {
      localStorage.setItem('jwt_token', token);
    }
  }

  obtenerToken(): string | null {
    if (this.isBrowser) {
      return localStorage.getItem('jwt_token');
    }
    return null;
  }

  cerrarSesion(): void {
    if (this.isBrowser) {
      localStorage.removeItem('jwt_token');
    }
  }

  obtenerDatosUsuario(): any {
    const token = this.obtenerToken();
    if (!token) return null;
    
    try {
      const payload = token.split('.')[1];
      const decodificado = window.atob(payload);
      return JSON.parse(decodificado);
    } catch (e) {
      return null;
    }
  }
}