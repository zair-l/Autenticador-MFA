import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth';
import { ProductService } from '../../core/services/product';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {
  usuario: any = null;
  productos: any[] = [];
  mensajeInfo = '';
  errorMensaje = '';

  constructor(
    private authService: AuthService, 
    private productService: ProductService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.usuario = this.authService.obtenerDatosUsuario();
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.productService.obtenerProductos().subscribe({
      next: (data) => this.productos = data,
      error: (err) => this.errorMensaje = 'No se pudieron cargar los productos.'
    });
  }

  probarCrearRol(): void {
    this.errorMensaje = '';
    this.mensajeInfo = '';
    this.authService.crearRol({ nombre: 'Supervisor' }).subscribe({
      next: () => {
        this.mensajeInfo = '¡Éxito! Rol creado en el sistema.';
      },
      error: (err) => {
        this.errorMensaje = `[ERROR DE SEGURIDAD RBAC - CÓDIGO ${err.status}]: ${err.error?.mensaje || 'Acceso Denegado: Los Empleados no pueden gestionar roles.'}`;
      }
    });
  }

  // PRUEBA 2 (ABAC - Tienda): Actualizar Stock (Solo si pertenece a tu misma tienda)
  actualizarStock(producto: any): void {
    this.errorMensaje = '';
    this.mensajeInfo = '';
    const nuevoStock = prompt(`Actualizar Stock de "${producto.nombre}" (Pertenece a Tienda ID #${producto.tienda_id}). Tu tienda asignada es la ID #${this.usuario?.tienda_id || '1'}.\nIngrese nuevo valor:`, producto.stock);
    
    if (nuevoStock !== null) {
      this.productService.actualizarProducto(producto.id, { stock: Number(nuevoStock) }).subscribe({
        next: () => {
          this.mensajeInfo = '¡Éxito! Stock actualizado correctamente (Cumple regla ABAC: Mismo ID de tienda).';
          this.cargarProductos();
        },
        error: (err) => {
          this.errorMensaje = `[ERROR DE SEGURIDAD ABAC - CÓDIGO ${err.status}]: ${err.error?.mensaje || 'Acceso Denegado: No puedes actualizar productos de otra tienda.'}`;
        }
      });
    }
  }

  eliminar(id: number): void {
    this.errorMensaje = '';
    this.mensajeInfo = '';
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      this.productService.eliminarProducto(id).subscribe({
        next: () => {
          this.mensajeInfo = '¡Éxito! Producto eliminado correctamente de la base de datos.';
          this.cargarProductos();
        },
        error: (err) => {
          this.errorMensaje = `[ERROR DE SEGURIDAD ABAC - CÓDIGO ${err.status}]: ${err.error?.mensaje || 'Acceso Denegado: Los Empleados no tienen autorización para eliminar productos.'}`;
        }
      });
    }
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}