import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartComponent } from '../cart/cart.component';
import { AuthComponent } from '../auth/auth.component';
import { CartService } from '../services/cart.service';
import { AuthService } from '../services/auth.service';
import { HttpClient } from '@angular/common/http';
import { OnInit } from '@angular/core';

export interface FoodItem {
  id: number;
  name: string;
  image: string;
  price: number;
  restaurantName: string;
  restaurantId?: number;
  rating: number;
  tags: string[];
  category: string;
}

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink, CartComponent, AuthComponent],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent implements OnInit {
  cartService = inject(CartService);
  authService = inject(AuthService);
  http = inject(HttpClient);

  categories = ['All', 'Filipino', 'Chicken', 'Pork', 'Seafood', 'Noodles', 'Rice Meals', 'Dessert', 'Drinks', 'Snacks', 'Pizza', 'Sushi', 'Vegan'];
  activeCategory = 'All';

  popularDishes: FoodItem[] = [];

  get filteredDishes(): FoodItem[] {
    if (this.activeCategory === 'All') {
      return this.popularDishes;
    }
    return this.popularDishes.filter(dish => {
      const cat = this.activeCategory.toLowerCase();
      // If the item has its own category, filter by that
      if (dish.category) {
        return dish.category.toLowerCase() === cat;
      }
      // Fallback to restaurant tags only for items without a category
      return dish.tags.some(tag => tag.trim().toLowerCase() === cat);
    });
  }

  ngOnInit() {
    this.http.get<any[]>('/api/food').subscribe({
      next: (data) => {
        this.popularDishes = data.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image ? (item.image.startsWith('http') ? item.image : item.image) : (item.restaurant?.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80'),
          restaurantName: item.restaurant?.name || 'Local Kitchen',
          restaurantId: item.restaurant?.id,
          rating: item.restaurant?.rating || 4.5,
          tags: item.restaurant?.tags ? item.restaurant.tags.split(',').map((t: string) => t.trim()) : ['Food'],
          category: item.category || ''
        }));
      },
      error: (err) => console.error('Failed to load menu items', err)
    });
  }

  setCategory(category: string) {
    this.activeCategory = category;
  }
}
