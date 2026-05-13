import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { AdminService } from '../services/admin.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  authService = inject(AuthService);
  adminService = inject(AdminService);
  router = inject(Router);

  activeTab = signal<string>('accounts');

  // Data
  metrics: any = {};
  users: any[] = [];
  restaurants: any[] = [];
  orders: any[] = [];

  // Loading
  loading = signal<boolean>(true);
  errorMsg = '';

  // New restaurant account form
  newRestaurant = {
    ownerName: '',
    email: '',
    password: '',
    restaurantName: '',
    tags: '',
    deliveryTime: '25-40 min'
  };
  createSuccess = '';
  createError = '';

  // Edit user modal
  editingUser: any = null;
  editForm = { name: '', email: '', role: '', password: '' };
  editSuccess = '';
  editError = '';

  // Order filter
  orderStatusFilter = '';
  statusOptions = ['PENDING', 'PREPARING', 'DELIVERING', 'COMPLETED', 'CANCELLED'];

  ngOnInit() {
    const user = this.authService.currentUser();
    if (!user || user.role !== 'ROLE_ADMIN') {
      this.router.navigate(['/']);
      return;
    }
    this.loadAll();
  }

  switchTab(tab: string) {
    this.activeTab.set(tab);
    this.errorMsg = '';
  }

  loadAll() {
    this.loading.set(true);
    this.adminService.getMetrics().subscribe({
      next: (data) => { this.metrics = data; this.loading.set(false); },
      error: (err) => { this.errorMsg = err.error?.message || 'Failed to load.'; this.loading.set(false); }
    });
    this.adminService.getAllUsers().subscribe({ next: (data) => this.users = data });
    this.adminService.getAllRestaurants().subscribe({ next: (data) => this.restaurants = data });
    this.adminService.getAllOrders().subscribe({ next: (data) => this.orders = data });
  }

  // ─── Restaurant Account Creation ──────────────────────────────────
  createRestaurantAccount() {
    this.createError = '';
    this.createSuccess = '';
    if (!this.newRestaurant.email || !this.newRestaurant.password || !this.newRestaurant.restaurantName) {
      this.createError = 'Email, password, and restaurant name are required.';
      return;
    }
    this.adminService.createRestaurantAccount(this.newRestaurant).subscribe({
      next: (res) => {
        this.createSuccess = `Restaurant "${res.restaurant.name}" created for ${res.owner.email}`;
        this.newRestaurant = { ownerName: '', email: '', password: '', restaurantName: '', tags: '', deliveryTime: '25-40 min' };
        // Refresh data
        this.adminService.getAllUsers().subscribe({ next: (data) => this.users = data });
        this.adminService.getAllRestaurants().subscribe({ next: (data) => this.restaurants = data });
        this.adminService.getMetrics().subscribe({ next: (data) => this.metrics = data });
        setTimeout(() => this.createSuccess = '', 5000);
      },
      error: (err) => {
        this.createError = err.error?.message || 'Failed to create restaurant account.';
      }
    });
  }

  // ─── Edit User ────────────────────────────────────────────────────
  openEditUser(user: any) {
    this.editingUser = user;
    this.editForm = { name: user.name, email: user.email, role: user.role, password: '' };
    this.editSuccess = '';
    this.editError = '';
  }

  cancelEdit() {
    this.editingUser = null;
  }

  saveUser() {
    if (!this.editingUser) return;
    this.editError = '';
    const updateData: any = {
      name: this.editForm.name,
      email: this.editForm.email,
      role: this.editForm.role
    };
    if (this.editForm.password) {
      updateData.password = this.editForm.password;
    }
    this.adminService.updateUser(this.editingUser.id, updateData).subscribe({
      next: () => {
        this.editSuccess = 'User updated successfully!';
        this.editingUser = null;
        this.adminService.getAllUsers().subscribe({ next: (data) => this.users = data });
        setTimeout(() => this.editSuccess = '', 3000);
      },
      error: (err) => {
        this.editError = err.error?.message || 'Failed to update user.';
      }
    });
  }

  deleteUser(userId: number) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    this.adminService.deleteUser(userId).subscribe({
      next: () => {
        this.users = this.users.filter(u => u.id !== userId);
        this.adminService.getMetrics().subscribe({ next: (data) => this.metrics = data });
      },
      error: (err) => alert(err.error?.message || 'Failed to delete user.')
    });
  }

  // ─── Orders ───────────────────────────────────────────────────────
  updateOrderStatus(orderId: number, newStatus: string) {
    this.adminService.updateOrderStatus(orderId, newStatus).subscribe({
      next: () => {
        const idx = this.orders.findIndex(o => o.id === orderId);
        if (idx !== -1) this.orders[idx].status = newStatus;
        this.adminService.getMetrics().subscribe({ next: (data) => this.metrics = data });
      }
    });
  }

  get filteredOrders(): any[] {
    if (!this.orderStatusFilter) return this.orders;
    return this.orders.filter(o => o.status === this.orderStatusFilter);
  }

  // ─── Helpers ──────────────────────────────────────────────────────
  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'ROLE_ADMIN': return 'role-admin';
      case 'ROLE_RESTAURANT': return 'role-restaurant';
      default: return 'role-user';
    }
  }

  getRoleLabel(role: string): string {
    switch (role) {
      case 'ROLE_ADMIN': return 'Admin';
      case 'ROLE_RESTAURANT': return 'Restaurant Owner';
      default: return 'Customer';
    }
  }

  getStatusClass(status: string): string {
    return (status || '').toLowerCase();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
