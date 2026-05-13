import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-owner-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Toast Notification -->
    <div class="toast" *ngIf="toastMsg" [class.success]="toastType === 'success'" [class.error]="toastType === 'error'">
      <span class="material-icons-outlined">{{ toastType === 'success' ? 'check_circle' : 'error' }}</span>
      {{ toastMsg }}
    </div>

    <div class="owner-layout">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <span class="material-icons-outlined brand-icon">storefront</span>
          <div>
            <h2>{{ restaurantInfo?.name || 'My Restaurant' }}</h2>
            <span class="restaurant-rating" *ngIf="restaurantInfo?.rating">⭐ {{ restaurantInfo.rating }}</span>
          </div>
        </div>
        
        <nav class="sidebar-nav">
          <a (click)="setTab('analytics')" class="nav-item" [class.active]="activeTab === 'analytics'">
            <span class="material-icons-outlined">analytics</span>
            Sales & Analytics
          </a>
          <a (click)="setTab('orders')" class="nav-item" [class.active]="activeTab === 'orders'">
            <span class="material-icons-outlined">receipt_long</span>
            Orders
            <span class="nav-badge" *ngIf="pendingCount > 0">{{ pendingCount }}</span>
          </a>
          <a (click)="setTab('menu')" class="nav-item" [class.active]="activeTab === 'menu'">
            <span class="material-icons-outlined">menu_book</span>
            Menu Items
          </a>
        </nav>
        
        <div class="sidebar-footer">
          <a href="/" class="nav-item back-link">
            <span class="material-icons-outlined">home</span>
            Back to Store
          </a>
          <a (click)="logout()" class="nav-item logout-link">
            <span class="material-icons-outlined">logout</span>
            Logout
          </a>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="owner-content">
        <header class="owner-topbar">
          <div>
            <h1 *ngIf="activeTab === 'analytics'">Sales & Analytics</h1>
            <h1 *ngIf="activeTab === 'orders'">Order Management</h1>
            <h1 *ngIf="activeTab === 'menu'">Menu Management</h1>
            <p class="subtitle">{{ authService.currentUser()?.name || authService.currentUser()?.email }} · Restaurant Owner</p>
          </div>
          <div class="topbar-actions">
            <span class="owner-badge">
              <span class="material-icons-outlined">storefront</span>
              {{ restaurantInfo?.name || 'Loading...' }}
            </span>
          </div>
        </header>

        <!-- Error -->
        <div *ngIf="errorMsg" class="error-state">
          <span class="material-icons-outlined" style="font-size:48px;color:#ef4444;">error_outline</span>
          <p style="color:#ef4444;font-weight:600;">{{ errorMsg }}</p>
        </div>

        <!-- ======== ANALYTICS TAB ======== -->
        <div *ngIf="activeTab === 'analytics'">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon today-icon">
                <span class="material-icons-outlined">today</span>
              </div>
              <div class="stat-info">
                <h3>Today's Sales</h3>
                <p>₱{{ metrics?.todaySales | number:'1.2-2' }}</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon revenue-icon">
                <span class="material-icons-outlined">account_balance_wallet</span>
              </div>
              <div class="stat-info">
                <h3>Lifetime Revenue</h3>
                <p>₱{{ metrics?.totalSales | number:'1.2-2' }}</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon orders-icon">
                <span class="material-icons-outlined">receipt_long</span>
              </div>
              <div class="stat-info">
                <h3>Total Orders</h3>
                <p>{{ metrics?.totalOrders }}</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon pending-icon">
                <span class="material-icons-outlined">hourglass_top</span>
              </div>
              <div class="stat-info">
                <h3>Pending</h3>
                <p>{{ metrics?.pendingOrders }}</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon completed-icon">
                <span class="material-icons-outlined">check_circle</span>
              </div>
              <div class="stat-info">
                <h3>Completed</h3>
                <p>{{ metrics?.completedOrders }}</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon menu-icon">
                <span class="material-icons-outlined">restaurant_menu</span>
              </div>
              <div class="stat-info">
                <h3>Menu Items</h3>
                <p>{{ menuItems.length }}</p>
              </div>
            </div>
          </div>

          <!-- Recent orders preview -->
          <section class="card-section">
            <div class="section-header">
              <h2>Recent Transactions</h2>
              <button class="btn-link" (click)="setTab('orders')">View All →</button>
            </div>
            <div class="table-wrap">
              <table class="data-table" *ngIf="orders.length > 0">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let order of orders.slice(0, 5)">
                    <td><strong>#{{ order.id }}</strong></td>
                    <td>{{ order.user?.name || order.user?.email || 'Customer' }}</td>
                    <td>
                      <span class="item-pill" *ngFor="let i of order.items">{{ i.quantity }}x {{ i.foodName }}</span>
                    </td>
                    <td class="amount">₱{{ order.totalAmount | number:'1.2-2' }}</td>
                    <td><span class="status-badge" [ngClass]="order.status?.toLowerCase()">{{ order.status }}</span></td>
                    <td>{{ order.orderTime | date:'short' }}</td>
                  </tr>
                </tbody>
              </table>
              <div *ngIf="orders.length === 0" class="empty-state">
                <span class="material-icons-outlined">inbox</span>
                <p>No orders yet for your restaurant.</p>
              </div>
            </div>
          </section>
        </div>

        <!-- ======== ORDERS TAB ======== -->
        <!-- ======== ORDERS TAB ======== -->
        <div *ngIf="activeTab === 'orders'">
          <div class="filter-bar">
            <label>Filter:</label>
            <select [(ngModel)]="orderFilter" class="filter-select">
              <option value="">All ({{ orders.length }})</option>
              <option value="PENDING">Pending</option>
              <option value="PREPARING">Preparing</option>
              <option value="DELIVERING">Delivering</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <section class="card-section">
            <div class="table-wrap">
              <table class="data-table" *ngIf="filteredOrders.length > 0">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Update</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let order of filteredOrders">
                    <td><strong>#{{ order.id }}</strong></td>
                    <td>
                      <div class="customer-cell">
                        <span class="customer-name">{{ order.user?.name || 'Customer' }}</span>
                        <span class="customer-email">{{ order.user?.email }}</span>
                      </div>
                    </td>
                    <td>
                      <span class="item-pill" *ngFor="let i of order.items">{{ i.quantity }}x {{ i.foodName }}</span>
                    </td>
                    <td class="amount">₱{{ order.totalAmount | number:'1.2-2' }}</td>
                    <td>{{ order.orderTime | date:'medium' }}</td>
                    <td><span class="status-badge" [ngClass]="order.status?.toLowerCase()">{{ order.status }}</span></td>
                    <td>
                      <select (change)="updateStatus(order.id, $event)" [value]="order.status" class="status-select">
                        <option value="PENDING">Pending</option>
                        <option value="PREPARING">Preparing</option>
                        <option value="DELIVERING">Delivering</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div *ngIf="filteredOrders.length === 0" class="empty-state">
                <span class="material-icons-outlined">inbox</span>
                <p>No orders found.</p>
              </div>
            </div>
          </section>
        </div>

        <!-- ======== MENU TAB ======== -->
        <!-- ======== MENU TAB ======== -->
        <div *ngIf="activeTab === 'menu'">
          <!-- Add menu item form -->
          <section class="card-section form-section">
            <h2>Add New Menu Item</h2>
            <form (ngSubmit)="addFoodItem()" class="menu-form">
              <div class="form-row">
                <div class="form-group">
                  <label>Food Name</label>
                  <input type="text" [(ngModel)]="newFood.name" name="name" required placeholder="e.g. Spicy Chicken Wings">
                </div>
                <div class="form-group">
                  <label>Price (₱)</label>
                  <input type="number" [(ngModel)]="newFood.price" name="price" required min="1" placeholder="0.00">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Description</label>
                  <input type="text" [(ngModel)]="newFood.description" name="desc" required placeholder="Short description of the dish">
                </div>
                <div class="form-group">
                  <label>Category</label>
                  <select [(ngModel)]="newFood.category" name="category" class="category-select">
                    <option value="">Select Category</option>
                    <option *ngFor="let cat of foodCategories" [value]="cat">{{ cat }}</option>
                  </select>
                </div>
              </div>
              <!-- Image Upload -->
              <div class="form-group">
                <label>Product Image</label>
                <div class="image-upload-area" (click)="fileInput.click()">
                  <input #fileInput type="file" accept="image/*" (change)="onImageSelected($event)" style="display:none;">
                  <div *ngIf="!imagePreview" class="upload-placeholder">
                    <span class="material-icons-outlined" style="font-size:40px;color:#ccc;">add_photo_alternate</span>
                    <span style="color:#999;font-size:0.9rem;">Click to upload image</span>
                  </div>
                  <img *ngIf="imagePreview" [src]="imagePreview" class="image-preview" alt="preview">
                </div>
                <small *ngIf="selectedFile" style="color:#666;">{{ selectedFile.name }} ({{ (selectedFile.size / 1024) | number:'1.0-0' }} KB)</small>
              </div>
              <button type="submit" class="btn-primary" [disabled]="isUploading">
                <span class="material-icons-outlined">{{ isUploading ? 'hourglass_top' : 'add' }}</span>
                {{ isUploading ? 'Uploading...' : 'Publish to Marketplace' }}
              </button>
            </form>
          </section>

          <!-- Current menu items -->
          <section class="card-section">
            <div class="section-header">
              <h2>Current Menu ({{ menuItems.length }} items)</h2>
            </div>
            <div class="menu-grid" *ngIf="menuItems.length > 0">
              <div class="menu-item-card" *ngFor="let item of menuItems" [class.editing]="editingItemId === item.id">

                <!-- VIEW MODE -->
                <ng-container *ngIf="editingItemId !== item.id">
                  <div class="menu-item-thumb" *ngIf="item.image">
                    <img [src]="getImageUrl(item.image)" [alt]="item.name">
                  </div>
                  <div class="menu-item-thumb placeholder-thumb" *ngIf="!item.image">
                    <span class="material-icons-outlined">restaurant</span>
                  </div>
                  <div class="menu-item-info">
                    <h4>{{ item.name }}</h4>
                    <p class="menu-item-desc">{{ item.description }}</p>
                    <div style="display:flex;align-items:center;gap:8px;">
                      <span class="menu-item-price">₱{{ item.price | number:'1.2-2' }}</span>
                      <span class="category-badge" *ngIf="item.category">{{ item.category }}</span>
                    </div>
                  </div>
                  <div class="card-actions">
                    <button class="edit-btn" (click)="startEdit(item)" title="Edit item">
                      <span class="material-icons-outlined">edit</span>
                    </button>
                    <button class="delete-btn" (click)="deleteMenuItem(item.id)" title="Remove item">
                      <span class="material-icons-outlined">delete</span>
                    </button>
                  </div>
                </ng-container>

                <!-- EDIT MODE -->
                <div *ngIf="editingItemId === item.id" class="edit-form-inline">
                  <div class="edit-row">
                    <div class="form-group">
                      <label>Name</label>
                      <input type="text" [(ngModel)]="editFood.name" name="editName">
                    </div>
                    <div class="form-group">
                      <label>Price (₱)</label>
                      <input type="number" [(ngModel)]="editFood.price" name="editPrice" min="1">
                    </div>
                  </div>
                  <div class="form-group">
                    <label>Description</label>
                    <input type="text" [(ngModel)]="editFood.description" name="editDesc">
                  </div>
                  <div class="form-group">
                    <label>Category</label>
                    <select [(ngModel)]="editFood.category" name="editCategory" class="category-select">
                      <option value="">Select Category</option>
                      <option *ngFor="let cat of foodCategories" [value]="cat">{{ cat }}</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Image</label>
                    <div class="image-upload-area small" (click)="editFileInput.click()">
                      <input #editFileInput type="file" accept="image/*" (change)="onEditImageSelected($event)" style="display:none;">
                      <img *ngIf="editImagePreview || item.image" [src]="editImagePreview || getImageUrl(item.image)" class="image-preview" alt="preview">
                      <div *ngIf="!editImagePreview && !item.image" class="upload-placeholder">
                        <span class="material-icons-outlined" style="font-size:24px;color:#ccc;">add_photo_alternate</span>
                      </div>
                    </div>
                  </div>
                  <div class="edit-actions">
                    <button class="btn-primary" (click)="saveEdit(item.id)" [disabled]="isUploading" style="padding:8px 18px;font-size:13px;">
                      <span class="material-icons-outlined" style="font-size:16px;">save</span>
                      {{ isUploading ? 'Saving...' : 'Save' }}
                    </button>
                    <button class="btn-cancel" (click)="cancelEdit()">Cancel</button>
                  </div>
                </div>

              </div>
            </div>
            <div *ngIf="menuItems.length === 0" class="empty-state">
              <span class="material-icons-outlined">restaurant_menu</span>
              <p>No menu items yet. Add your first dish above!</p>
            </div>
          </section>
        </div>

      </main>
    </div>
  `,
  styles: [`
    .owner-layout { display: flex; min-height: 100vh; background-color: #f3f4f6; }

    /* Sidebar */
    .sidebar { width: 270px; background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%); display: flex; flex-direction: column; position: fixed; height: 100vh; z-index: 100; box-shadow: 4px 0 20px rgba(0,0,0,0.15); }
    .sidebar-header { padding: 24px 20px; display: flex; align-items: center; gap: 12px; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .sidebar-header .brand-icon { color: #FFA500; font-size: 32px; }
    .sidebar-header h2 { font-size: 16px; margin: 0; color: #fff; font-weight: 700; line-height: 1.3; }
    .restaurant-rating { font-size: 12px; color: rgba(255,255,255,0.6); }
    .sidebar-nav { padding: 20px 12px; flex: 1; }
    .nav-item { display: flex; align-items: center; gap: 12px; padding: 13px 16px; color: rgba(255,255,255,0.55); border-radius: 10px; margin-bottom: 4px; font-weight: 500; cursor: pointer; font-size: 14px; transition: all 0.2s ease; position: relative; }
    .nav-item:hover { background-color: rgba(255,165,0,0.12); color: rgba(255,255,255,0.9); }
    .nav-item.active { background-color: rgba(255,165,0,0.18); color: #fff; font-weight: 600; }
    .nav-item.active .material-icons-outlined { color: #FFA500; }
    .nav-badge { position: absolute; right: 12px; background: #ef4444; color: white; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 10px; }
    .sidebar-footer { padding: 16px 12px; border-top: 1px solid rgba(255,255,255,0.08); }
    .back-link:hover { background-color: rgba(255,255,255,0.08); color: rgba(255,255,255,0.9); }
    .logout-link:hover { color: #ff6b6b; background-color: rgba(255,107,107,0.12); }

    /* Main Content */
    .owner-content { flex: 1; margin-left: 270px; padding: 36px 40px; }
    .owner-topbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
    .owner-topbar h1 { font-size: 26px; margin-bottom: 4px; color: #1a1a2e; font-weight: 700; }
    .subtitle { color: #94a3b8; font-size: 14px; }
    .owner-badge { display: flex; align-items: center; gap: 8px; background: linear-gradient(135deg, #fff7ed, #ffedd5); padding: 8px 16px; border-radius: 20px; color: #c2410c; font-weight: 600; font-size: 13px; }
    .owner-badge .material-icons-outlined { font-size: 18px; }

    /* Loading */
    .loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 300px; gap: 16px; color: #94a3b8; }
    .spinner { width: 40px; height: 40px; border: 4px solid #e2e8f0; border-top: 4px solid #FFA500; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Stats */
    .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 32px; }
    .stat-card { background: white; padding: 22px; border-radius: 14px; box-shadow: 0 2px 12px rgba(0,0,0,0.04); display: flex; align-items: center; gap: 18px; transition: transform 0.2s, box-shadow 0.2s; border: 1px solid rgba(0,0,0,0.04); }
    .stat-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
    .stat-icon { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 24px; }
    .stat-icon.today-icon { background: linear-gradient(135deg, #fef3c7, #fde68a); color: #d97706; }
    .stat-icon.revenue-icon { background: linear-gradient(135deg, #dcfce7, #bbf7d0); color: #16a34a; }
    .stat-icon.orders-icon { background: linear-gradient(135deg, #e0e7ff, #c7d2fe); color: #4f46e5; }
    .stat-icon.pending-icon { background: linear-gradient(135deg, #ffe4e6, #fecdd3); color: #e11d48; }
    .stat-icon.completed-icon { background: linear-gradient(135deg, #d1fae5, #a7f3d0); color: #059669; }
    .stat-icon.menu-icon { background: linear-gradient(135deg, #f3e8ff, #e9d5ff); color: #9333ea; }
    .stat-info h3 { margin: 0; font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 500; }
    .stat-info p { margin: 4px 0 0 0; font-size: 26px; font-weight: 700; color: #1e293b; }

    /* Card sections */
    .card-section { background: white; border-radius: 14px; box-shadow: 0 2px 12px rgba(0,0,0,0.04); padding: 24px; margin-bottom: 24px; border: 1px solid rgba(0,0,0,0.04); }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .section-header h2 { font-size: 17px; color: #1e293b; margin: 0; }
    .btn-link { background: none; border: none; color: #FFA500; font-weight: 600; cursor: pointer; font-size: 14px; }
    .btn-link:hover { text-decoration: underline; }
    .table-wrap { overflow-x: auto; }

    /* Data table */
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 12px 14px; text-align: left; border-bottom: 1px solid #f1f5f9; }
    .data-table th { font-weight: 600; color: #94a3b8; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
    .data-table tbody tr { transition: background-color 0.15s; }
    .data-table tbody tr:hover { background-color: #fafafa; }
    .data-table td { font-size: 13px; color: #475569; }
    .customer-cell { display: flex; flex-direction: column; gap: 1px; }
    .customer-name { font-weight: 600; color: #1e293b; font-size: 13px; }
    .customer-email { font-size: 11px; color: #94a3b8; }
    .item-pill { display: inline-block; background: #f0f4f8; padding: 3px 7px; border-radius: 5px; font-size: 11px; margin: 1px 2px; color: #476282; border: 1px solid #dce4ec; }
    .amount { font-weight: 700; color: #1e293b; }

    /* Status badges */
    .status-badge { font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px; }
    .status-badge.pending { background: #fef3c7; color: #b45309; }
    .status-badge.preparing { background: #e0e7ff; color: #4338ca; }
    .status-badge.delivering { background: #dbeafe; color: #1d4ed8; }
    .status-badge.completed { background: #dcfce7; color: #15803d; }
    .status-badge.cancelled { background: #fee2e2; color: #b91c1c; }
    .status-select { padding: 6px 10px; border-radius: 6px; border: 1px solid #e2e8f0; font-size: 12px; background: white; cursor: pointer; font-family: 'Inter', sans-serif; }
    .status-select:focus { outline: none; border-color: #FFA500; box-shadow: 0 0 0 3px rgba(255,165,0,0.1); }

    /* Filter bar */
    .filter-bar { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; padding: 14px 20px; background: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); border: 1px solid rgba(0,0,0,0.04); }
    .filter-bar label { font-weight: 600; font-size: 13px; color: #475569; }
    .filter-select { padding: 8px 12px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 13px; color: #475569; background: white; cursor: pointer; font-family: 'Inter', sans-serif; }
    .filter-select:focus { outline: none; border-color: #FFA500; }

    /* Menu form */
    .form-section h2 { font-size: 17px; color: #1e293b; margin: 0 0 20px 0; }
    .menu-form { display: flex; flex-direction: column; gap: 16px; }
    .form-row { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group label { font-weight: 600; font-size: 13px; color: #475569; }
    .form-group input { padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14px; font-family: 'Inter', sans-serif; transition: border-color 0.2s; }
    .form-group input:focus { border-color: #FFA500; outline: none; box-shadow: 0 0 0 3px rgba(255,165,0,0.1); }
    .btn-primary { display: flex; align-items: center; justify-content: center; gap: 8px; background: linear-gradient(135deg, #FFA500, #f59e0b); color: white; padding: 12px 24px; border-radius: 10px; font-weight: 600; font-size: 14px; border: none; cursor: pointer; transition: all 0.2s; width: fit-content; }
    .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(255,165,0,0.3); }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .success-text { color: #16a34a; font-weight: 600; font-size: 14px; }
    .category-select { padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14px; font-family: 'Inter', sans-serif; transition: border-color 0.2s; background: white; cursor: pointer; }
    .category-select:focus { border-color: #FFA500; outline: none; box-shadow: 0 0 0 3px rgba(255,165,0,0.1); }
    .category-badge { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 10px; background: #eff6ff; color: #3b82f6; }

    /* Menu grid */
    .menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
    .menu-item-card { background: #fafafa; border: 1px solid #f0f0f0; border-radius: 12px; padding: 0; display: flex; align-items: stretch; transition: all 0.2s; overflow: hidden; }
    .menu-item-card:hover { border-color: #FFA500; background: #fffbf5; }
    .menu-item-thumb { width: 90px; min-height: 90px; flex-shrink: 0; overflow: hidden; }
    .menu-item-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .menu-item-thumb.placeholder-thumb { display: flex; align-items: center; justify-content: center; background: #f0f0f0; color: #ccc; }
    .menu-item-thumb.placeholder-thumb .material-icons-outlined { font-size: 32px; }
    .menu-item-info { flex: 1; padding: 14px 16px; }
    .menu-item-card:hover { border-color: #FFA500; background: #fffbf5; }
    .menu-item-info h4 { margin: 0 0 4px 0; font-size: 15px; color: #1e293b; }
    .menu-item-desc { margin: 0 0 8px 0; font-size: 13px; color: #94a3b8; }
    .menu-item-price { font-weight: 700; color: #f59e0b; font-size: 16px; }
    .delete-btn { background: transparent; border: none; color: #cbd5e1; cursor: pointer; padding: 6px; border-radius: 6px; transition: all 0.2s; }
    .delete-btn:hover { color: #ef4444; background: rgba(239,68,68,0.08); }
    .edit-btn { background: transparent; border: none; color: #cbd5e1; cursor: pointer; padding: 6px; border-radius: 6px; transition: all 0.2s; }
    .edit-btn:hover { color: #3b82f6; background: rgba(59,130,246,0.08); }
    .card-actions { display: flex; flex-direction: column; gap: 2px; padding: 8px; align-self: center; }

    /* Edit mode */
    .menu-item-card.editing { flex-direction: column; padding: 16px; }
    .edit-form-inline { display: flex; flex-direction: column; gap: 12px; width: 100%; }
    .edit-row { display: grid; grid-template-columns: 2fr 1fr; gap: 12px; }
    .edit-actions { display: flex; gap: 10px; margin-top: 4px; }
    .btn-cancel { background: #f1f5f9; border: 1px solid #e2e8f0; padding: 8px 18px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; color: #64748b; transition: all 0.2s; }
    .btn-cancel:hover { background: #e2e8f0; }
    .image-upload-area.small { min-height: 60px; padding: 10px; }
    .image-upload-area.small .image-preview { max-height: 80px; }

    /* Image upload */
    .image-upload-area { border: 2px dashed #e2e8f0; border-radius: 10px; padding: 20px; cursor: pointer; text-align: center; transition: all 0.2s; background: #fafafa; min-height: 100px; display: flex; align-items: center; justify-content: center; }
    .image-upload-area:hover { border-color: #FFA500; background: #fffbf5; }
    .upload-placeholder { display: flex; flex-direction: column; align-items: center; gap: 6px; }
    .image-preview { max-height: 150px; max-width: 100%; border-radius: 8px; object-fit: contain; }

    /* Toast */
    .toast { position: fixed; top: 20px; right: 20px; z-index: 9999; display: flex; align-items: center; gap: 10px; padding: 14px 24px; border-radius: 10px; font-weight: 600; font-size: 14px; box-shadow: 0 8px 30px rgba(0,0,0,0.15); animation: toastSlide 0.3s ease-out; }
    .toast.success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .toast.error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
    @keyframes toastSlide { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

    /* Empty state */
    .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 50px 20px; color: #94a3b8; gap: 10px; }
    .empty-state .material-icons-outlined { font-size: 44px; opacity: 0.5; }

    @media (max-width: 1024px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 768px) {
      .sidebar { width: 70px; }
      .sidebar-header h2, .sidebar-header .restaurant-rating, .nav-item span:not(.material-icons-outlined):not(.nav-badge) { display: none; }
      .owner-content { margin-left: 70px; padding: 20px; }
      .stats-grid { grid-template-columns: 1fr; }
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class OwnerDashboardComponent implements OnInit {
  authService = inject(AuthService);
  http = inject(HttpClient);
  router = inject(Router);

  activeTab = 'analytics';
  loading = false;
  errorMsg = '';
  metrics: any = null;
  orders: any[] = [];
  menuItems: any[] = [];
  restaurantInfo: any = null;
  orderFilter = '';
  
  foodCategories = ['Filipino', 'Chicken', 'Pork', 'Seafood', 'Noodles', 'Rice Meals', 'Dessert', 'Drinks', 'Snacks', 'Pizza', 'Sushi', 'Vegan', 'Other'];
  newFood: any = { name: '', description: '', price: 0, category: '' };
  menuSuccess = false;
  toastMsg = '';
  toastType: 'success' | 'error' = 'success';
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  isUploading = false;
  editingItemId: number | null = null;
  editFood: any = { name: '', description: '', price: 0, category: '' };
  editFile: File | null = null;
  editImagePreview: string | null = null;

  private get headers() {
    return new HttpHeaders({ 'Authorization': `Bearer ${this.authService.currentUser()?.token}` });
  }

  get pendingCount(): number {
    return this.orders.filter(o => o.status === 'PENDING').length;
  }

  get filteredOrders(): any[] {
    if (!this.orderFilter) return this.orders;
    return this.orders.filter(o => o.status === this.orderFilter);
  }

  ngOnInit() {
    const user = this.authService.currentUser();
    if (!user || user.role !== 'ROLE_RESTAURANT') {
      this.router.navigate(['/']);
      return;
    }
    this.loadRestaurantInfo();
    this.loadData();
    this.loadMenu();
  }

  loadRestaurantInfo() {
    this.http.get<any>('/api/owner/restaurant', { headers: this.headers }).subscribe({
      next: (data) => this.restaurantInfo = data,
      error: (err) => console.error('Restaurant info error:', err.status, err.message)
    });
  }

  setTab(tab: string) {
    this.activeTab = tab;
    this.errorMsg = '';
    this.loadData();
    if (tab === 'menu') this.loadMenu();
  }

  loadData() {
    this.loading = true;
    this.errorMsg = '';

    const metricsUrl = '/api/owner/metrics';
    const ordersUrl = '/api/owner/orders';
    const opts = { headers: this.headers };

    if (this.activeTab === 'analytics' || this.activeTab === 'orders') {
      // Load metrics
      this.http.get<any>(metricsUrl, opts).subscribe({
        next: (data) => { this.metrics = data; },
        error: (err) => { console.error('Metrics error:', err.status, err.message); }
      });

      // Load orders
      this.http.get<any[]>(ordersUrl, opts).subscribe({
        next: (data) => {
          try {
            this.orders = (data || []).sort((a: any, b: any) => {
              const timeA = a.orderTime ? new Date(a.orderTime).getTime() : 0;
              const timeB = b.orderTime ? new Date(b.orderTime).getTime() : 0;
              return timeB - timeA;
            });
          } catch (e) {
            console.error('Sort error:', e);
            this.orders = data || [];
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Orders error:', err.status, err.message);
          this.loading = false;
          if (err.status === 401 || err.status === 403) {
            this.errorMsg = 'Session expired. Redirecting to login...';
            this.authService.logout();
            this.router.navigate(['/']);
          } else {
            this.errorMsg = `Failed to load orders: ${err.error?.message || err.statusText || 'Unknown error'}`;
          }
        }
      });
    } else {
      this.loading = false;
      this.menuSuccess = false;
    }
  }

  loadMenu() {
    this.http.get<any[]>('/api/owner/menu', { headers: this.headers }).subscribe({
      next: (data) => this.menuItems = data || [],
      error: (err) => {
        console.error('Menu error:', err.status, err.message);
        if (err.status === 401 || err.status === 403) {
          this.authService.logout();
          this.router.navigate(['/']);
        }
      }
    });
  }


  updateStatus(orderId: number, event: Event) {
    const select = event.target as HTMLSelectElement;
    const newStatus = select.value;
    this.http.put(`/api/owner/orders/${orderId}/status`, { status: newStatus }, { headers: this.headers })
      .subscribe({
        next: () => {
          const o = this.orders.find(ord => ord.id === orderId);
          if (o) o.status = newStatus;
          this.showToast(`Order #${orderId} updated to ${newStatus}`, 'success');
          // Refresh metrics when order is completed or any status change
          this.http.get<any>('/api/owner/metrics', { headers: this.headers })
            .subscribe(data => this.metrics = data);
        },
        error: (err) => {
          console.error('Status update error:', err);
          this.showToast('Failed to update order status', 'error');
        }
      });
  }

  addFoodItem() {
    if (!this.newFood.name || !this.newFood.price) return;
    this.isUploading = true;

    if (this.selectedFile) {
      // Use multipart upload
      const formData = new FormData();
      formData.append('name', this.newFood.name);
      formData.append('description', this.newFood.description);
      formData.append('price', this.newFood.price.toString());
      if (this.newFood.category) formData.append('category', this.newFood.category);
      formData.append('image', this.selectedFile);

      const authHeaders = new HttpHeaders({ 'Authorization': `Bearer ${this.authService.currentUser()?.token}` });
      this.http.post('/api/owner/food/with-image', formData, { headers: authHeaders })
        .subscribe({
          next: () => {
            this.showToast('Menu item added with image!', 'success');
            this.resetMenuForm();
            this.loadMenu();
          },
          error: (err) => {
            console.error('Add food error:', err);
            this.showToast('Failed to add menu item', 'error');
            this.isUploading = false;
          }
        });
    } else {
      // No image, use regular JSON post
      this.http.post('/api/owner/food', this.newFood, { headers: this.headers })
        .subscribe({
          next: () => {
            this.showToast('Menu item added!', 'success');
            this.resetMenuForm();
            this.loadMenu();
          },
          error: (err) => {
            console.error('Add food error:', err);
            this.showToast('Failed to add menu item', 'error');
            this.isUploading = false;
          }
        });
    }
  }

  onImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];
      const reader = new FileReader();
      reader.onload = (e: any) => this.imagePreview = e.target.result;
      reader.readAsDataURL(this.selectedFile);
    }
  }

  resetMenuForm() {
    this.newFood = { name: '', description: '', price: 0, category: '' };
    this.selectedFile = null;
    this.imagePreview = null;
    this.isUploading = false;
  }

  getImageUrl(path: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return path;
  }

  showToast(msg: string, type: 'success' | 'error') {
    this.toastMsg = msg;
    this.toastType = type;
    setTimeout(() => this.toastMsg = '', 3500);
  }

  deleteMenuItem(itemId: number) {
    if (!confirm('Remove this menu item?')) return;
    this.http.delete(`/api/owner/food/${itemId}`, { headers: this.headers }).subscribe({
      next: () => {
        this.menuItems = this.menuItems.filter(i => i.id !== itemId);
        this.showToast('Menu item removed', 'success');
      },
      error: () => this.showToast('Failed to remove item', 'error')
    });
  }

  // ─── Edit Menu Item ─────────────────────────────────────────────────

  startEdit(item: any) {
    this.editingItemId = item.id;
    this.editFood = { name: item.name, description: item.description || '', price: item.price, category: item.category || '' };
    this.editFile = null;
    this.editImagePreview = null;
  }

  cancelEdit() {
    this.editingItemId = null;
    this.editFile = null;
    this.editImagePreview = null;
  }

  onEditImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.editFile = input.files[0];
      const reader = new FileReader();
      reader.onload = (e: any) => this.editImagePreview = e.target.result;
      reader.readAsDataURL(this.editFile);
    }
  }

  saveEdit(itemId: number) {
    if (!this.editFood.name || !this.editFood.price) return;
    this.isUploading = true;

    const formData = new FormData();
    formData.append('name', this.editFood.name);
    formData.append('description', this.editFood.description);
    formData.append('price', this.editFood.price.toString());
    if (this.editFood.category) formData.append('category', this.editFood.category);
    if (this.editFile) {
      formData.append('image', this.editFile);
    }

    const authHeaders = new HttpHeaders({ 'Authorization': `Bearer ${this.authService.currentUser()?.token}` });
    this.http.put(`/api/owner/food/${itemId}`, formData, { headers: authHeaders })
      .subscribe({
        next: () => {
          this.showToast('Menu item updated!', 'success');
          this.editingItemId = null;
          this.editFile = null;
          this.editImagePreview = null;
          this.isUploading = false;
          this.loadMenu();
        },
        error: (err) => {
          console.error('Edit error:', err);
          this.showToast('Failed to update item', 'error');
          this.isUploading = false;
        }
      });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}

