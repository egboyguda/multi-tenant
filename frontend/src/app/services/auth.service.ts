import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, tap } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = '/api/auth';
  
  public currentUser = signal<{id: number, email: string, token: string, role: string, name: string} | null>(null);
  public authModalVisible = signal<boolean>(false);

  constructor(private http: HttpClient) {
    const stored = localStorage.getItem('user');
    if (stored) {
      this.currentUser.set(JSON.parse(stored));
    }
  }

  toggleAuthModal() {
    this.authModalVisible.update(v => !v);
  }

  login(credentials: any) {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(res => {
        if (res.token) {
          const userData = {
            id: res.id,
            email: res.email,
            token: res.token,
            role: res.role || 'ROLE_USER',
            name: res.name || res.email
          };
          this.currentUser.set(userData);
          localStorage.setItem('user', JSON.stringify(userData));
          this.authModalVisible.set(false);
        }
      })
    );
  }

  register(userData: any) {
    return this.http.post<any>(`${this.apiUrl}/register`, userData);
  }

  logout() {
    this.currentUser.set(null);
    localStorage.removeItem('user');
  }
}
