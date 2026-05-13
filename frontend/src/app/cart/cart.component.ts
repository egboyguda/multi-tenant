import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../services/cart.service';
import { AuthService } from '../services/auth.service';
import { OrderService } from '../services/order.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cart-overlay" *ngIf="cartService.cartVisible()" (click)="cartService.toggleCart()">
      <div class="cart-sidebar" (click)="$event.stopPropagation()">
        <div class="cart-header">
          <h2>
            <span class="material-icons-outlined" style="vertical-align:middle;margin-right:6px;">shopping_cart</span>
            Your Cart
          </h2>
          <button class="icon-btn close-btn" (click)="cartService.toggleCart()">
            <span class="material-icons-outlined">close</span>
          </button>
        </div>

        <div class="cart-body">
          <!-- Empty state -->
          <div *ngIf="cartService.items().length === 0 && !orderSuccess" class="empty-cart">
            <span class="material-icons-outlined empty-icon">shopping_bag</span>
            <p>Your cart is empty.</p>
            <small style="color:#aaa;">Explore our menu and add items!</small>
          </div>

          <!-- Order placed success -->
          <div *ngIf="orderSuccess" class="success-state">
            <span class="material-icons-outlined" style="font-size:64px;color:#43e97b;">check_circle</span>
            <h3>Order Placed!</h3>
            <p>Your order has been sent to the kitchen.</p>
            <button class="btn-secondary" (click)="goToDashboard()">View My Orders</button>
          </div>

          <!-- Cart items -->
          <div *ngIf="cartService.items().length > 0 && !orderSuccess">
            <div class="cart-item" *ngFor="let item of cartService.items()">
              <div class="item-info">
                <h4>{{ item.name }}</h4>
                <span class="price">₱{{ item.price | number:'1.2-2' }}</span>
              </div>
              <div class="quantity-controls">
                <button (click)="cartService.updateQuantity(item.id, item.quantity - 1)">−</button>
                <span>{{ item.quantity }}</span>
                <button (click)="cartService.updateQuantity(item.id, item.quantity + 1)">+</button>
              </div>
              <button class="remove-btn" (click)="cartService.removeFromCart(item.id)">
                <span class="material-icons-outlined" style="font-size:18px;">delete_outline</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="cart-footer" *ngIf="cartService.items().length > 0 && !orderSuccess">
          <div class="summary-row">
            <span>Subtotal ({{ cartService.itemCount() }} items)</span>
            <span>₱{{ cartService.total() | number:'1.2-2' }}</span>
          </div>
          <div class="summary-row">
            <span>Delivery Fee</span>
            <span style="color:#43e97b;font-weight:600;">FREE</span>
          </div>
          <div class="total-row">
            <span>Total</span>
            <strong>₱{{ cartService.total() | number:'1.2-2' }}</strong>
          </div>

          <!-- Error message -->
          <div *ngIf="errorMsg" class="error-msg">
            <span class="material-icons-outlined" style="font-size:16px;">error</span>
            {{ errorMsg }}
          </div>

          <button class="btn-primary checkout-btn" (click)="checkout()" [disabled]="isProcessing">
            <span *ngIf="!isProcessing">
              <span class="material-icons-outlined" style="font-size:18px;vertical-align:middle;margin-right:4px;">lock</span>
              Place Order — ₱{{ cartService.total() | number:'1.2-2' }}
            </span>
            <span *ngIf="isProcessing">Processing...</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cart-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; justify-content: flex-end; }
    .cart-sidebar { width: 420px; max-width: 100%; background: white; height: 100%; display: flex; flex-direction: column; animation: slideIn 0.3s ease-out; }
    @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
    .cart-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #eee; }
    .cart-header h2 { margin: 0; font-size: 1.35rem; display: flex; align-items: center; }
    .cart-body { flex: 1; overflow-y: auto; padding: 20px 24px; }
    .empty-cart { text-align: center; color: #888; margin-top: 60px; }
    .empty-icon { font-size: 4rem; opacity: 0.4; margin-bottom: 10px; display: block; }

    .success-state { text-align: center; padding: 40px 0; }
    .success-state h3 { margin: 15px 0 8px; font-size: 1.4rem; color: #1a1a2e; }
    .success-state p { color: #888; margin-bottom: 20px; }
    .btn-secondary { background: #f5f5f5; border: 1px solid #ddd; padding: 10px 24px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 0.9rem; transition: all 0.2s; }
    .btn-secondary:hover { background: #eee; }

    .cart-item { display: flex; align-items: center; gap: 12px; padding: 14px 0; border-bottom: 1px solid #f5f5f5; }
    .item-info { flex: 1; }
    .item-info h4 { margin: 0 0 4px 0; font-size: 0.95rem; color: #333; }
    .price { color: #FFA500; font-weight: 600; font-size: 0.9rem; }
    .quantity-controls { display: flex; align-items: center; gap: 10px; background: #f9f9f9; padding: 4px; border-radius: 20px; }
    .quantity-controls button { background: white; border: none; width: 28px; height: 28px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; font-weight: bold; box-shadow: 0 1px 4px rgba(0,0,0,0.08); font-size: 1rem; }
    .quantity-controls button:hover { background: #f0f0f0; }
    .quantity-controls span { min-width: 20px; text-align: center; font-weight: 600; }
    .remove-btn { background: none; border: none; color: #ccc; cursor: pointer; padding: 4px; border-radius: 6px; transition: color 0.2s; }
    .remove-btn:hover { color: #ef4444; }

    .cart-footer { padding: 20px 24px; border-top: 1px solid #eee; background: #fafbfc; }
    .summary-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.9rem; color: #666; }
    .total-row { display: flex; justify-content: space-between; align-items: center; margin: 12px 0 16px; font-size: 1.2rem; padding-top: 12px; border-top: 1px dashed #ddd; }
    .total-row strong { color: #1a1a2e; }
    .error-msg { display: flex; align-items: center; gap: 6px; color: #ef4444; font-size: 0.85rem; margin-bottom: 10px; background: #fef2f2; padding: 8px 12px; border-radius: 8px; }
    .checkout-btn { width: 100%; padding: 15px; font-size: 1rem; border-radius: 10px; }
    .checkout-btn:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class CartComponent {
  cartService = inject(CartService);
  authService = inject(AuthService);
  orderService = inject(OrderService);
  router = inject(Router);

  isProcessing = false;
  orderSuccess = false;
  errorMsg = '';

  checkout() {
    if (!this.authService.currentUser()) {
      this.cartService.toggleCart();
      this.authService.toggleAuthModal();
      return;
    }

    if (this.cartService.items().length === 0) return;

    this.isProcessing = true;
    this.errorMsg = '';

    this.orderService.placeOrder(this.cartService.total(), this.cartService.items())
      .subscribe({
        next: (res) => {
          this.isProcessing = false;
          this.orderSuccess = true;
          this.cartService.clearCart();
        },
        error: (err) => {
          this.isProcessing = false;
          this.errorMsg = err.error?.message || 'Checkout failed. Please try again.';
          console.error('Checkout error:', err);
        }
      });
  }

  goToDashboard() {
    this.orderSuccess = false;
    this.cartService.toggleCart();
    this.router.navigate(['/dashboard']);
  }
}
