import { Injectable, signal, computed } from '@angular/core';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  restaurantId?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems = signal<CartItem[]>([]);
  public cartVisible = signal<boolean>(false);

  // Computed signals for derived state
  public items = computed(() => this.cartItems());
  public itemCount = computed(() => this.cartItems().reduce((acc, item) => acc + item.quantity, 0));
  public total = computed(() => this.cartItems().reduce((acc, item) => acc + (item.price * item.quantity), 0));

  constructor() {}

  toggleCart() {
    this.cartVisible.update(v => !v);
  }

  addToCart(item: Omit<CartItem, 'quantity'>) {
    this.cartItems.update(items => {
      const existing = items.find(i => i.id === item.id);
      if (existing) {
        return items.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...items, { ...item, quantity: 1 }];
    });
    // Auto-open cart on first add
    if (!this.cartVisible()) {
       this.cartVisible.set(true);
    }
  }

  removeFromCart(itemId: number) {
    this.cartItems.update(items => items.filter(i => i.id !== itemId));
  }

  updateQuantity(itemId: number, quantity: number) {
    if (quantity <= 0) {
      this.removeFromCart(itemId);
      return;
    }
    this.cartItems.update(items => items.map(i => i.id === itemId ? { ...i, quantity } : i));
  }

  clearCart() {
    this.cartItems.set([]);
  }
}
