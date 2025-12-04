import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { AuthRequest, LoginResponse, UserDTO } from '../types/auth';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/v1';

  private readonly tokenSignal = signal<string | null>(null);
  private readonly userSignal = signal<UserDTO | null>(null);

  public readonly isAuthenticated = computed(() => this.tokenSignal() !== null);
  public readonly currentUser = this.userSignal.asReadonly();

  constructor(private http: HttpClient) {
    this.loadSessionFromStorage();
  }

  login(request: AuthRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, request).pipe(
      tap((response) => {
        localStorage.setItem('token', response.token);

        this.tokenSignal.set(response.token);
      }),
      catchError((error) => {
        this.tokenSignal.set(null);
        return throwError(() => new Error('Login fallido o credenciales inválidas.'));
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    this.tokenSignal.set(null);
    this.userSignal.set(null);
  }

  private loadSessionFromStorage(): void {
    const token = localStorage.getItem('token');
    if (token) {
      this.tokenSignal.set(token);
    }
  }
}
