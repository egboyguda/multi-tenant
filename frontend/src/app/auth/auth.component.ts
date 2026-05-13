import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auth-overlay" *ngIf="authService.authModalVisible()" (click)="authService.toggleAuthModal()">
      <div class="auth-modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2>{{ isLogin ? 'Welcome Back' : 'Create an Account' }}</h2>
          <button class="icon-btn close-btn" (click)="authService.toggleAuthModal()">
            <span class="material-icons-outlined">close</span>
          </button>
        </div>
        
        <div class="modal-body">
          <form (ngSubmit)="onSubmit()">
            <div class="form-group" *ngIf="!isLogin">
              <label>Full Name</label>
              <input type="text" [(ngModel)]="name" name="name" placeholder="John Doe" required>
            </div>
            <div class="form-group">
              <label>Email Address</label>
              <input type="email" [(ngModel)]="email" name="email" placeholder="you@example.com" required>
            </div>
            <div class="form-group">
              <label>Password</label>
              <input type="password" [(ngModel)]="password" name="password" placeholder="••••••••" required>
            </div>
            
            <div class="error-msg" *ngIf="errorMsg">{{ errorMsg }}</div>
            <div class="success-msg" *ngIf="successMsg">{{ successMsg }}</div>

            <button type="submit" class="btn-primary auth-submit-btn">
              {{ isLogin ? 'Log In' : 'Sign Up' }}
            </button>
          </form>
        </div>
        
        <div class="modal-footer">
          <p *ngIf="isLogin">
            Don't have an account? <a href="javascript:void(0)" (click)="toggleMode()">Sign Up</a>
          </p>
          <p *ngIf="!isLogin">
            Already have an account? <a href="javascript:void(0)" (click)="toggleMode()">Log In</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; opacity: 1; animation: fadeIn 0.2s ease-out; }
    .auth-modal { background: white; padding: 0; border-radius: 12px; width: 400px; max-width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.1); overflow: hidden; }
    @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 25px; border-bottom: 1px solid #f0f0f0; }
    .modal-header h2 { margin: 0; font-size: 1.25rem; }
    .modal-body { padding: 25px; }
    .form-group { margin-bottom: 15px; }
    .form-group label { display: block; margin-bottom: 5px; font-weight: 500; font-size: 0.9rem; color: #555; }
    .form-group input { width: 100%; padding: 12px 15px; border: 1px solid #ddd; border-radius: 8px; font-size: 1rem; outline: none; transition: border-color 0.2s; box-sizing: border-box; }
    .form-group input:focus { border-color: #FFA500; box-shadow: 0 0 0 3px rgba(255,165,0,0.1); }
    .auth-submit-btn { width: 100%; padding: 14px; font-size: 1.05rem; margin-top: 10px; }
    .modal-footer { padding: 15px 25px; text-align: center; background: #fafafa; border-top: 1px solid #f0f0f0; font-size: 0.9rem; }
    .modal-footer a { color: #FFA500; text-decoration: none; font-weight: 600; }
    .modal-footer a:hover { text-decoration: underline; }
    .error-msg { color: #d32f2f; font-size: 0.85rem; margin-bottom: 15px; }
    .success-msg { color: #2e7d32; font-size: 0.85rem; margin-bottom: 15px; }
  `]
})
export class AuthComponent {
  authService = inject(AuthService);
  
  isLogin = true;
  name = '';
  email = '';
  password = '';
  
  errorMsg = '';
  successMsg = '';

  toggleMode() {
    this.isLogin = !this.isLogin;
    this.errorMsg = '';
    this.successMsg = '';
  }

  onSubmit() {
    this.errorMsg = '';
    this.successMsg = '';
    
    if (this.isLogin) {
      this.authService.login({ email: this.email, password: this.password }).subscribe({
        next: () => {
          // Modal closes itself in the service
        },
        error: (err) => {
          this.errorMsg = 'Invalid email or password.';
        }
      });
    } else {
      this.authService.register({ name: this.name, email: this.email, password: this.password }).subscribe({
        next: () => {
          this.successMsg = 'Account constructed! You can now log in.';
          this.isLogin = true;
          this.password = '';
        },
        error: (err) => {
          this.errorMsg = err.error?.message || 'Failed to register account.';
        }
      });
    }
  }
}
