import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = '/api/orders';
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  placeOrder(totalAmount: number, items: any[]) {
    const user = this.authService.currentUser();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${user?.token}`,
      'Content-Type': 'application/json'
    });
    
    const mappedItems = items.map(i => ({
      foodName: i.name,
      price: i.price,
      quantity: i.quantity
    }));

    const targetRestaurantId = items.length > 0 ? items[0].restaurantId : null;

    const orderPayload = {
      totalAmount,
      restaurant: targetRestaurantId ? { id: targetRestaurantId } : null,
      items: mappedItems
    };

    return this.http.post<any>(this.apiUrl, orderPayload, { headers });
  }

  getAllOrders() {
    const user = this.authService.currentUser();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${user?.token}`
    });
    return this.http.get<any[]>('/api/admin/orders', { headers });
  }
}
