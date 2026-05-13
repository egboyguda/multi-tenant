import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-wrapper">
      <!-- Top Bar -->
      <nav class="top-bar">
        <a routerLink="/" class="brand">
          <span class="material-icons-outlined brand-icon">restaurant_menu</span>
          <h2>UEP<span class="highlight"> Bite</span></h2>
        </a>
        <div class="user-info">
          <span class="material-icons-outlined" style="color:#FFA500;">account_circle</span>
          <span>{{ authService.currentUser()?.name || authService.currentUser()?.email }}</span>
          <button class="logout-btn" (click)="logout()">
            <span class="material-icons-outlined">logout</span> Log Out
          </button>
        </div>
      </nav>

      <div class="dashboard-container">
        <!-- Stats Row -->
        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-icon" style="background:linear-gradient(135deg,#667eea,#764ba2);">
              <span class="material-icons-outlined">receipt_long</span>
            </div>
            <div class="stat-text">
              <span class="stat-value">{{ orders.length }}</span>
              <span class="stat-label">Total Orders</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background:linear-gradient(135deg,#f093fb,#f5576c);">
              <span class="material-icons-outlined">pending_actions</span>
            </div>
            <div class="stat-text">
              <span class="stat-value">{{ activeOrders }}</span>
              <span class="stat-label">Active Orders</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background:linear-gradient(135deg,#4facfe,#00f2fe);">
              <span class="material-icons-outlined">check_circle</span>
            </div>
            <div class="stat-text">
              <span class="stat-value">{{ completedOrders }}</span>
              <span class="stat-label">Completed</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background:linear-gradient(135deg,#43e97b,#38f9d7);">
              <span class="material-icons-outlined">payments</span>
            </div>
            <div class="stat-text">
              <span class="stat-value">₱{{ totalSpent | number:'1.0-0' }}</span>
              <span class="stat-label">Total Spent</span>
            </div>
          </div>
        </div>

        <!-- Orders Section -->
        <section class="orders-section">
          <div class="section-header">
            <h2>My Orders</h2>
            <a routerLink="/" class="back-link">
              <span class="material-icons-outlined">storefront</span> Browse Menu
            </a>
          </div>

          <div *ngIf="orders.length === 0 && !loading" class="empty-state">
            <span class="material-icons-outlined">receipt_long</span>
            <h3>No orders yet</h3>
            <p>Start ordering your favorite Filipino dishes!</p>
            <a routerLink="/" class="btn-primary" style="display:inline-block;padding:12px 30px;text-decoration:none;border-radius:8px;">Browse Menu</a>
          </div>

          <div class="orders-list">
            <div class="order-card" *ngFor="let order of orders">
              <div class="order-card-header">
                <div class="order-meta">
                  <span class="order-id">#{{ order.id }}</span>
                  <span class="order-restaurant">
                    <span class="material-icons-outlined" style="font-size:16px;">storefront</span>
                    {{ order.restaurant?.name || 'Restaurant' }}
                  </span>
                </div>
                <span class="status-badge" [ngClass]="order.status?.toLowerCase()">
                  {{ order.status }}
                </span>
              </div>

              <div class="order-card-body">
                <div class="order-items-list">
                  <div class="order-item-row" *ngFor="let item of order.items">
                    <span class="item-qty">{{ item.quantity }}x</span>
                    <span class="item-name">{{ item.foodName }}</span>
                    <span class="item-price">₱{{ item.price * item.quantity | number:'1.2-2' }}</span>
                  </div>
                </div>
              </div>

              <div class="order-card-footer">
                <span class="order-time">
                  <span class="material-icons-outlined" style="font-size:14px;">schedule</span>
                  {{ order.orderTime | date:'MMM d, y h:mm a' }}
                </span>
                <span class="order-total">₱{{ order.totalAmount | number:'1.2-2' }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .page-wrapper { min-height: 100vh; background: linear-gradient(135deg, #f5f7fa 0%, #e4e9f0 100%); font-family: 'Inter', sans-serif; }
    .top-bar { display: flex; justify-content: space-between; align-items: center; padding: 15px 40px; background: white; box-shadow: 0 2px 10px rgba(0,0,0,0.06); }
    .brand { display: flex; align-items: center; gap: 8px; text-decoration: none; color: inherit; }
    .brand-icon { font-size: 28px; color: #e74c3c; }
    .brand h2 { margin: 0; font-size: 1.4rem; }
    .highlight { color: #FFA500; }
    .user-info { display: flex; align-items: center; gap: 10px; font-weight: 500; color: #555; }
    .logout-btn { display: flex; align-items: center; gap: 4px; background: none; border: 1px solid #ddd; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 0.85rem; color: #666; transition: all 0.2s; }
    .logout-btn:hover { background: #f5f5f5; border-color: #ccc; }

    .dashboard-container { max-width: 1100px; margin: 0 auto; padding: 30px 20px; }

    .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
    .stat-card { background: white; border-radius: 14px; padding: 20px; display: flex; align-items: center; gap: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.04); }
    .stat-icon { width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; }
    .stat-icon .material-icons-outlined { font-size: 24px; }
    .stat-text { display: flex; flex-direction: column; }
    .stat-value { font-size: 1.5rem; font-weight: 700; color: #1a1a2e; }
    .stat-label { font-size: 0.8rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }

    .orders-section { background: white; border-radius: 16px; padding: 30px; box-shadow: 0 2px 12px rgba(0,0,0,0.04); }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .section-header h2 { margin: 0; font-size: 1.4rem; color: #1a1a2e; }
    .back-link { display: flex; align-items: center; gap: 5px; color: #FFA500; text-decoration: none; font-weight: 600; font-size: 0.9rem; }
    .back-link:hover { text-decoration: underline; }

    .empty-state { text-align: center; padding: 60px 20px; }
    .empty-state .material-icons-outlined { font-size: 64px; color: #ddd; }
    .empty-state h3 { color: #333; margin: 15px 0 8px; }
    .empty-state p { color: #888; margin-bottom: 20px; }

    .orders-list { display: flex; flex-direction: column; gap: 16px; }
    .order-card { border: 1px solid #f0f0f0; border-radius: 12px; overflow: hidden; transition: transform 0.2s, box-shadow 0.2s; }
    .order-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.08); }

    .order-card-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; background: #fafbfc; border-bottom: 1px solid #f0f0f0; }
    .order-meta { display: flex; align-items: center; gap: 16px; }
    .order-id { font-weight: 700; font-size: 1rem; color: #1a1a2e; }
    .order-restaurant { display: flex; align-items: center; gap: 4px; font-size: 0.85rem; color: #666; }

    .status-badge { font-size: 0.75rem; font-weight: 700; padding: 5px 12px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px; }
    .status-badge.pending { background: #fff3e0; color: #e65100; }
    .status-badge.preparing { background: #e3f2fd; color: #1565c0; }
    .status-badge.delivering { background: #f3e5f5; color: #7b1fa2; }
    .status-badge.completed { background: #e8f5e9; color: #2e7d32; }
    .status-badge.cancelled { background: #fce4ec; color: #c62828; }

    .order-card-body { padding: 16px 20px; }
    .order-items-list { display: flex; flex-direction: column; gap: 8px; }
    .order-item-row { display: flex; align-items: center; gap: 10px; font-size: 0.9rem; }
    .item-qty { background: #f5f5f5; padding: 2px 8px; border-radius: 6px; font-weight: 600; color: #FFA500; font-size: 0.8rem; }
    .item-name { flex: 1; color: #444; }
    .item-price { font-weight: 600; color: #333; }

    .order-card-footer { display: flex; justify-content: space-between; align-items: center; padding: 14px 20px; background: #fafbfc; border-top: 1px solid #f0f0f0; }
    .order-time { display: flex; align-items: center; gap: 5px; font-size: 0.8rem; color: #999; }
    .order-total { font-size: 1.15rem; font-weight: 700; color: #FFA500; }

    @media (max-width: 768px) {
      .stats-row { grid-template-columns: repeat(2, 1fr); }
      .top-bar { padding: 15px 20px; }
      .dashboard-container { padding: 20px 15px; }
    }
  `]
})
export class UserDashboardComponent implements OnInit {
  authService = inject(AuthService);
  http = inject(HttpClient);
  router = inject(Router);

  orders: any[] = [];
  loading = true;

  get activeOrders(): number {
    return this.orders.filter(o => ['PENDING', 'PREPARING', 'DELIVERING'].includes(o.status)).length;
  }

  get completedOrders(): number {
    return this.orders.filter(o => o.status === 'COMPLETED').length;
  }

  get totalSpent(): number {
    return this.orders
      .filter(o => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  }

  ngOnInit() {
    const user = this.authService.currentUser();
    if (!user || user.role !== 'ROLE_USER') {
      this.router.navigate(['/']);
      return;
    }
    this.fetchOrders();
  }

  fetchOrders() {
    const user = this.authService.currentUser();
    if (!user) { this.loading = false; return; }

    const headers = new HttpHeaders({ 'Authorization': `Bearer ${user.token}` });
    this.http.get<any[]>('/api/orders', { headers }).subscribe({
      next: (data) => {
        this.orders = (data || []).sort((a, b) =>
          new Date(b.orderTime).getTime() - new Date(a.orderTime).getTime()
        );
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load orders', err);
        this.loading = false;
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
