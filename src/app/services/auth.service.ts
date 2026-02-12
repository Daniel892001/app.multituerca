import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, tap, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface User {
  id: number;
  email: string;
  name?: string;
  nombre?: string;
  apellido?: string;
  telefono?: string;
  phone?: string;
  addresses?: any[];
  createdAt?: Date;
  role: string;
  permissions?: any;
}

interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user: User;
    token: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    // Cargar usuario desde localStorage si existe
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const savedUser = localStorage.getItem('currentUser');
    const savedToken = localStorage.getItem('authToken');

    if (savedUser && savedToken) {
      try {
        const user = JSON.parse(savedUser);
        this.currentUserSubject.next(user);
        // Verificar si el token sigue siendo válido
        this.verifyToken().subscribe({
          error: () => {
            // Si el token no es válido, limpiar datos
            this.logout();
          }
        });
      } catch (error) {
        console.error('Error cargando usuario desde storage:', error);
        this.logout();
      }
    }
  }

  login(email: string, password: string): Observable<User> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password })
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            const { user, token } = response.data;
            localStorage.setItem('currentUser', JSON.stringify(user));
            localStorage.setItem('authToken', token);
            this.currentUserSubject.next(user);
          }
        }),
        catchError(this.handleError),
        // Mapear la respuesta para devolver solo el usuario
        map(response => {
          if (response.success && response.data) {
            return response.data.user;
          }
          throw new Error('Invalid response');
        })
      );
  }

  register(userData: { email: string; password: string; name: string; phone?: string }): Observable<User> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, userData)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            const { user, token } = response.data;
            localStorage.setItem('currentUser', JSON.stringify(user));
            localStorage.setItem('authToken', token);
            this.currentUserSubject.next(user);
          }
        }),
        catchError(this.handleError),
        // Mapear la respuesta para devolver solo el usuario
        map(response => {
          if (response.success && response.data) {
            return response.data.user;
          }
          throw new Error('Invalid response');
        })
      );
  }

  // Solicitar registro (nuevo sistema)
  requestRegistration(userData: {
    nombre: string;
    apellido?: string;
    email: string;
    password: string;
    telefono?: string;
    direccion?: string;
    requestedRole: 'cliente' | 'empleado';
    justification?: string;
  }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/request-registration`, userData)
      .pipe(
        catchError(this.handleError)
      );
  }

  logout(): Observable<any> {
    const token = localStorage.getItem('authToken');

    if (token) {
      const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

      return this.http.post<AuthResponse>(`${this.apiUrl}/logout`, {}, { headers })
        .pipe(
          catchError((error) => {
            // Incluso si hay error en el servidor, limpiar datos locales
            console.error('Error en logout del servidor:', error);
            this.clearUserData();
            return new Observable(observer => {
              observer.next({ success: true, message: 'Sesión cerrada localmente' });
              observer.complete();
            });
          }),
          tap((response) => {
            console.log('Logout del servidor exitoso:', response);
            this.clearUserData();
          })
        );
    } else {
      this.clearUserData();
      return new Observable(observer => {
        observer.next({ success: true, message: 'No había sesión activa' });
        observer.complete();
      });
    }
  }

  verifyToken(): Observable<AuthResponse> {
    const token = localStorage.getItem('authToken');

    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<AuthResponse>(`${this.apiUrl}/verify`, { headers })
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.currentUserSubject.next(response.data.user);
          }
        }),
        catchError(this.handleError)
      );
  }

  getProfile(): Observable<AuthResponse> {
    const token = localStorage.getItem('authToken');

    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<AuthResponse>(`${this.apiUrl}/profile`, { headers })
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            localStorage.setItem('currentUser', JSON.stringify(response.data.user));
            this.currentUserSubject.next(response.data.user);
          }
        }),
        catchError(this.handleError)
      );
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null && localStorage.getItem('authToken') !== null;
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'admin';
  }

  getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }

  private clearUserData(): void {
    // Limpiar localStorage
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    
    // Limpiar sessionStorage también por si acaso
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('authToken');
    
    // Actualizar el BehaviorSubject
    this.currentUserSubject.next(null);
    
    // Log para debugging
    console.log('✅ Datos de usuario limpiados completamente');
  }

  private handleError(error: any): Observable<never> {
    console.error('Error en AuthService:', error);

    let errorMessage = 'Error de conexión';

    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    return throwError(() => new Error(errorMessage));
  }

  // ===== MÉTODOS PARA ADMINISTRADORES =====

  // Obtener solicitudes pendientes
  getPendingRequests(): Observable<any> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get<any>(`${this.apiUrl}/admin/requests`, { headers })
      .pipe(catchError(this.handleError));
  }

  // Aprobar o rechazar solicitud
  reviewRequest(requestId: number, action: 'approve' | 'reject', comments?: string): Observable<any> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.post<any>(`${this.apiUrl}/admin/requests/${requestId}/review`, {
      action,
      comments
    }, { headers }).pipe(catchError(this.handleError));
  }

  // Obtener estadísticas del sistema
  getSystemStats(): Observable<any> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get<any>(`${this.apiUrl}/admin/stats`, { headers })
      .pipe(catchError(this.handleError));
  }

  // Obtener todos los usuarios
  getAllUsers(): Observable<any> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get<any>(`${this.apiUrl}/admin/users`, { headers })
      .pipe(catchError(this.handleError));
  }

  // Activar/desactivar usuario
  updateUserStatus(userId: number, isActive: boolean): Observable<any> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.patch<any>(`${this.apiUrl}/admin/users/${userId}/status`, { isActive }, { headers })
      .pipe(catchError(this.handleError));
  }

  // Alias para compatibilidad
  toggleUserStatus(userId: number, isActive: boolean): Observable<any> {
    return this.updateUserStatus(userId, isActive);
  }

  // Crear usuario directamente (solo admin)
  createUser(userData: {
    nombre: string;
    apellido: string;
    email: string;
    telefono?: string;
    direccion?: string;
    role: 'empleado' | 'admin';
  }): Observable<any> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.post<any>(`${this.apiUrl}/admin/users`, userData, { headers })
      .pipe(catchError(this.handleError));
  }

  // Resetear contraseña de usuario (solo admin)
  resetUserPassword(userId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.post<any>(`${this.apiUrl}/admin/users/${userId}/reset-password`, {}, { headers })
      .pipe(catchError(this.handleError));
  }

  // Verificar si el usuario tiene un rol específico
  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user ? user.role === role : false;
  }

  // Verificar si el usuario tiene permisos específicos
  hasPermission(resource: string, action: string): boolean {
    const user = this.getCurrentUser();
    if (!user || !user.permissions) return false;

    const resourcePermission = user.permissions[resource];
    if (!resourcePermission) return false;

    return (
      resourcePermission === 'full' ||
      resourcePermission === action ||
      (action === 'read' && ['read', 'write', 'full'].includes(resourcePermission)) ||
      (action === 'write' && ['write', 'full'].includes(resourcePermission))
    );
  }

  // ===== MÉTODOS PARA GESTIÓN DE CONTRASEÑA =====

  // Cambiar contraseña del usuario
  changePassword(currentPassword: string, newPassword: string): Observable<AuthResponse> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.post<AuthResponse>(`${this.apiUrl}/change-password`, {
      currentPassword,
      newPassword
    }, { headers }).pipe(
      tap(response => {
        if (response.success) {
          // Limpiar datos locales ya que el usuario debe volver a autenticarse
          this.clearUserData();
        }
      }),
      catchError(this.handleError)
    );
  }

  // Validar contraseña actual
  validateCurrentPassword(password: string): Observable<{valid: boolean}> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.post<{valid: boolean}>(`${this.apiUrl}/validate-password`, {
      password
    }, { headers }).pipe(catchError(this.handleError));
  }

  // ===== MÉTODOS PARA GESTIÓN DE NOMBRE DE USUARIO =====

  // Actualizar nombre de usuario
  updateUsername(newUsername: string): Observable<AuthResponse> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.post<AuthResponse>(`${this.apiUrl}/update-username`, {
      newUsername
    }, { headers }).pipe(
      tap(response => {
        if (response.success && response.data) {
          // Actualizar datos locales con el nuevo nombre de usuario
          const updatedUser = response.data.user;
          localStorage.setItem('currentUser', JSON.stringify(updatedUser));
          this.currentUserSubject.next(updatedUser);
        }
      }),
      catchError(this.handleError)
    );
  }

  // Verificar disponibilidad de nombre de usuario
  checkUsernameAvailability(username: string): Observable<{available: boolean; message?: string}> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.post<{available: boolean; message?: string}>(`${this.apiUrl}/check-username`, {
      username
    }, { headers }).pipe(catchError(this.handleError));
  }
}