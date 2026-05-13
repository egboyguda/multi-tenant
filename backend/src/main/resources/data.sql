-- =============================================
-- UEP Bite Multi-Tenant Platform - Seed Data
-- Currency: Philippine Peso (₱)
-- =============================================

-- Categories
INSERT IGNORE INTO category (id, name) VALUES 
(1, 'Fast Food'), (2, 'Filipino'), (3, 'Japanese'), (4, 'Italian'), (5, 'Dessert'), (6, 'Healthy'), (7, 'Beverages'), (8, 'Street Food');

-- Users (password for all: password123)
-- BCrypt hash with $2a$ prefix for Spring Security compatibility
INSERT IGNORE INTO users (id, email, name, password, role) VALUES
(1, 'admin@uepbite.com', 'System Admin', '$2a$10$GEkZ7/Adixjm4DuyrUplB.Db3OQVqlKbheoOIY9JSbHawNgCYoWV.', 'ROLE_ADMIN'),
(2, 'customer@uepbite.com', 'Juan Dela Cruz', '$2a$10$GEkZ7/Adixjm4DuyrUplB.Db3OQVqlKbheoOIY9JSbHawNgCYoWV.', 'ROLE_USER'),
(3, 'owner@uepbite.com', 'Maria Clara', '$2a$10$GEkZ7/Adixjm4DuyrUplB.Db3OQVqlKbheoOIY9JSbHawNgCYoWV.', 'ROLE_RESTAURANT'),
(4, 'owner2@uepbite.com', 'Manila Pizza CEO', '$2a$10$GEkZ7/Adixjm4DuyrUplB.Db3OQVqlKbheoOIY9JSbHawNgCYoWV.', 'ROLE_RESTAURANT'),
(5, 'rosa@uepbite.com', 'Rosa Santos', '$2a$10$GEkZ7/Adixjm4DuyrUplB.Db3OQVqlKbheoOIY9JSbHawNgCYoWV.', 'ROLE_USER'),
(6, 'pedro@uepbite.com', 'Pedro Reyes', '$2a$10$GEkZ7/Adixjm4DuyrUplB.Db3OQVqlKbheoOIY9JSbHawNgCYoWV.', 'ROLE_USER'),
(7, 'owner3@uepbite.com', 'Chef Tanaka', '$2a$10$GEkZ7/Adixjm4DuyrUplB.Db3OQVqlKbheoOIY9JSbHawNgCYoWV.', 'ROLE_RESTAURANT'),
(8, 'owner4@uepbite.com', 'Lola Betty', '$2a$10$GEkZ7/Adixjm4DuyrUplB.Db3OQVqlKbheoOIY9JSbHawNgCYoWV.', 'ROLE_RESTAURANT'),
(9, 'anna@uepbite.com', 'Anna Garcia', '$2a$10$GEkZ7/Adixjm4DuyrUplB.Db3OQVqlKbheoOIY9JSbHawNgCYoWV.', 'ROLE_USER'),
(10, 'mike@uepbite.com', 'Mike Tan', '$2a$10$GEkZ7/Adixjm4DuyrUplB.Db3OQVqlKbheoOIY9JSbHawNgCYoWV.', 'ROLE_USER'),
(11, 'owner5@uepbite.com', 'Green Chef Marco', '$2a$10$GEkZ7/Adixjm4DuyrUplB.Db3OQVqlKbheoOIY9JSbHawNgCYoWV.', 'ROLE_RESTAURANT');

-- Restaurants (each linked to an owner)
INSERT IGNORE INTO restaurant (id, name, image, rating, delivery_time, tags, owner_id) VALUES
(1, 'Manila Fiesta Chicken', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80', 4.9, '20-30 min', 'Filipino, Chicken', 3),
(2, 'Tokyo Zen Sushi', 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&q=80', 4.8, '30-45 min', 'Sushi, Japanese', 7),
(3, 'Tito Roy''s Pizza', 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800&q=80', 4.7, '30-40 min', 'Pizza, Italian', 4),
(4, 'Green Life Salads', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80', 4.6, '15-25 min', 'Vegan, Healthy', 11),
(5, 'Lola''s Bakery', 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=800&q=80', 4.9, '10-20 min', 'Dessert, Pastries', 8);

-- =============================================
-- Food Items (with category for each item)
-- =============================================

-- Manila Fiesta Chicken (Restaurant 1, Owner: Maria Clara)
INSERT IGNORE INTO food_item (id, name, description, price, category, restaurant_id) VALUES
(1, 'Crispy Fried Chicken (1pc) w/ Rice', 'Classic golden fried chicken with gravy and steamed rice', 95.00, 'Chicken', 1),
(2, 'Pancit Palabok', 'Traditional rice noodles with rich shrimp sauce and chicharron', 120.00, 'Noodles', 1),
(3, 'Halo-Halo Supreme', 'Shaved ice dessert with ube, leche flan, and mixed fruits', 150.00, 'Dessert', 1),
(4, 'Chicken Inasal w/ Rice', 'Grilled chicken marinated in annatto and calamansi', 110.00, 'Chicken', 1),
(5, 'Sinigang na Baboy', 'Pork ribs sinigang with vegetables in tamarind broth', 180.00, 'Filipino', 1),
(6, 'Leche Flan', 'Rich and creamy caramel custard baked to perfection', 130.00, 'Dessert', 1);

-- Tokyo Zen Sushi (Restaurant 2, Owner: Chef Tanaka)
INSERT IGNORE INTO food_item (id, name, description, price, category, restaurant_id) VALUES
(7, 'Spicy Tuna Maki', 'Fresh tuna rolled with spicy mayo and cucumber', 220.00, 'Sushi', 2),
(8, 'Salmon Sashimi (6 pcs)', 'Premium sliced Norwegian salmon cuts', 350.00, 'Sushi', 2),
(9, 'California Roll (8 pcs)', 'Crab stick, avocado, and cucumber maki roll', 280.00, 'Sushi', 2),
(10, 'Chicken Katsu Curry', 'Crispy chicken cutlet with Japanese curry and rice', 260.00, 'Rice Meals', 2),
(11, 'Ramen Tonkotsu', 'Rich pork bone broth ramen with chashu and egg', 320.00, 'Noodles', 2),
(12, 'Gyoza (6 pcs)', 'Pan-fried pork dumplings with dipping sauce', 180.00, 'Snacks', 2);

-- Tito Roy's Pizza (Restaurant 3, Owner: Manila Pizza CEO)
INSERT IGNORE INTO food_item (id, name, description, price, category, restaurant_id) VALUES
(13, 'Pepperoni Overload Pizza', '12" hand-tossed pizza with double pepperoni', 450.00, 'Pizza', 3),
(14, 'Hawaiian Delight', '12" pizza with sweet pineapples and smoked ham', 400.00, 'Pizza', 3),
(15, 'Margherita Classic', '12" pizza with fresh mozzarella, tomato, and basil', 380.00, 'Pizza', 3),
(16, 'Garlic Bread Sticks (6 pcs)', 'Crispy garlic bread sticks with cheese dip', 120.00, 'Snacks', 3),
(17, 'Carbonara Pasta', 'Creamy bacon carbonara with shaved parmesan', 280.00, 'Noodles', 3),
(18, 'Meat Lovers Pizza', '12" pizza loaded with sausage, bacon, and pepperoni', 520.00, 'Pizza', 3);

-- Green Life Salads (Restaurant 4, Owner: Green Chef Marco)
INSERT IGNORE INTO food_item (id, name, description, price, category, restaurant_id) VALUES
(19, 'Quinoa Buddha Bowl', 'Healthy power bowl with roasted tofu and veggies', 280.00, 'Vegan', 4),
(20, 'Caesar Salad', 'Romaine lettuce with croutons and parmesan dressing', 220.00, 'Vegan', 4),
(21, 'Smoothie Bowl', 'Acai bowl topped with granola and fresh fruits', 250.00, 'Dessert', 4),
(22, 'Grilled Chicken Wrap', 'Whole wheat wrap with grilled chicken and greens', 230.00, 'Chicken', 4);

-- Lola's Bakery (Restaurant 5, Owner: Lola Betty)
INSERT IGNORE INTO food_item (id, name, description, price, category, restaurant_id) VALUES
(23, 'Ube Cheese Pandesal (Box of 6)', 'Soft pandesal stuffed with ube halaya and cheese', 180.00, 'Dessert', 5),
(24, 'Ensaymada', 'Sweet butter bread topped with sugar and grated cheese', 85.00, 'Dessert', 5),
(25, 'Chocolate Cake Slice', 'Rich triple chocolate layer cake with ganache', 160.00, 'Dessert', 5),
(26, 'Buko Pandan', 'Creamy coconut and pandan jelly dessert cup', 140.00, 'Dessert', 5),
(27, 'Coffee Crinkles (Box of 12)', 'Chewy coffee-flavored cookies with powdered sugar', 200.00, 'Snacks', 5);

-- =============================================
-- Orders (realistic history across restaurants)
-- Each order total = sum of its order_items
-- =============================================
INSERT IGNORE INTO orders (id, user_id, restaurant_id, total_amount, status, order_time) VALUES
-- Completed orders (historical)
(1, 2, 1, 380.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 7 DAY)),     -- Juan: 4x Chicken = 380
(2, 5, 1, 290.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 6 DAY)),     -- Rosa: Inasal + Sinigang = 290
(3, 2, 3, 850.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 5 DAY)),     -- Juan: Pepperoni + Hawaiian = 850
(4, 6, 2, 570.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 5 DAY)),     -- Pedro: Tuna + Sashimi = 570
(5, 9, 5, 405.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 4 DAY)),     -- Anna: Pandesal + Ensaymada + Buko = 405
(6, 10, 1, 360.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 3 DAY)),    -- Mike: Palabok + Inasal + Flan = 360
(7, 5, 3, 520.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 3 DAY)),     -- Rosa: Meat Lovers = 520
(8, 2, 2, 600.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 2 DAY)),     -- Juan: Ramen + California = 600
(9, 6, 4, 510.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 2 DAY)),     -- Pedro: Buddha + Wrap = 510
(10, 9, 1, 245.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 1 DAY)),    -- Anna: Halo-Halo + Chicken = 245
(11, 10, 5, 340.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 1 DAY)),   -- Mike: Cake + Pandesal = 340
-- Today's completed orders
(12, 2, 1, 215.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 4 HOUR)),   -- Juan: Chicken + Palabok = 215
(13, 5, 2, 440.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 3 HOUR)),   -- Rosa: Katsu + Gyoza = 440
-- Active orders (various statuses)
(14, 6, 3, 450.00, 'PREPARING', DATE_SUB(NOW(), INTERVAL 30 MINUTE)),  -- Pedro: Pepperoni = 450
(15, 9, 1, 150.00, 'PENDING', DATE_SUB(NOW(), INTERVAL 15 MINUTE)),    -- Anna: Halo-Halo = 150
(16, 10, 4, 280.00, 'PREPARING', DATE_SUB(NOW(), INTERVAL 20 MINUTE)), -- Mike: Buddha Bowl = 280
(17, 2, 5, 445.00, 'PENDING', DATE_SUB(NOW(), INTERVAL 5 MINUTE)),     -- Juan: 2x Pandesal + Ensaymada = 445
(18, 5, 2, 320.00, 'DELIVERING', DATE_SUB(NOW(), INTERVAL 45 MINUTE)), -- Rosa: Ramen = 320
-- Cancelled order
(19, 6, 3, 400.00, 'CANCELLED', DATE_SUB(NOW(), INTERVAL 1 DAY));      -- Pedro: Hawaiian (cancelled)

-- =============================================
-- Order Items (each item matches a real menu item, totals match order amounts)
-- =============================================
INSERT IGNORE INTO order_item (id, order_id, food_name, quantity, price) VALUES
-- Order 1: Manila Fiesta — Juan orders 4x Fried Chicken = 4×95 = 380
(1, 1, 'Crispy Fried Chicken (1pc) w/ Rice', 4, 95.00),
-- Order 2: Manila Fiesta — Rosa orders Inasal(110) + Sinigang(180) = 290
(2, 2, 'Chicken Inasal w/ Rice', 1, 110.00),
(3, 2, 'Sinigang na Baboy', 1, 180.00),
-- Order 3: Tito Roy's — Juan orders Pepperoni(450) + Hawaiian(400) = 850
(4, 3, 'Pepperoni Overload Pizza', 1, 450.00),
(5, 3, 'Hawaiian Delight', 1, 400.00),
-- Order 4: Tokyo Zen — Pedro orders Tuna(220) + Sashimi(350) = 570
(6, 4, 'Spicy Tuna Maki', 1, 220.00),
(7, 4, 'Salmon Sashimi (6 pcs)', 1, 350.00),
-- Order 5: Lola's — Anna orders Pandesal(180) + Ensaymada(85) + Buko(140) = 405
(8, 5, 'Ube Cheese Pandesal (Box of 6)', 1, 180.00),
(9, 5, 'Ensaymada', 1, 85.00),
(10, 5, 'Buko Pandan', 1, 140.00),
-- Order 6: Manila Fiesta — Mike orders Palabok(120) + Inasal(110) + Flan(130) = 360
(11, 6, 'Pancit Palabok', 1, 120.00),
(12, 6, 'Chicken Inasal w/ Rice', 1, 110.00),
(13, 6, 'Leche Flan', 1, 130.00),
-- Order 7: Tito Roy's — Rosa orders Meat Lovers(520) = 520
(14, 7, 'Meat Lovers Pizza', 1, 520.00),
-- Order 8: Tokyo Zen — Juan orders Ramen(320) + California(280) = 600
(15, 8, 'Ramen Tonkotsu', 1, 320.00),
(16, 8, 'California Roll (8 pcs)', 1, 280.00),
-- Order 9: Green Life — Pedro orders Buddha(280) + Wrap(230) = 510
(17, 9, 'Quinoa Buddha Bowl', 1, 280.00),
(18, 9, 'Grilled Chicken Wrap', 1, 230.00),
-- Order 10: Manila Fiesta — Anna orders Halo-Halo(150) + Chicken(95) = 245
(19, 10, 'Halo-Halo Supreme', 1, 150.00),
(20, 10, 'Crispy Fried Chicken (1pc) w/ Rice', 1, 95.00),
-- Order 11: Lola's — Mike orders Cake(160) + Pandesal(180) = 340
(21, 11, 'Chocolate Cake Slice', 1, 160.00),
(22, 11, 'Ube Cheese Pandesal (Box of 6)', 1, 180.00),
-- Order 12: Manila Fiesta (today) — Juan orders Chicken(95) + Palabok(120) = 215
(23, 12, 'Crispy Fried Chicken (1pc) w/ Rice', 1, 95.00),
(24, 12, 'Pancit Palabok', 1, 120.00),
-- Order 13: Tokyo Zen (today) — Rosa orders Katsu(260) + Gyoza(180) = 440
(25, 13, 'Chicken Katsu Curry', 1, 260.00),
(26, 13, 'Gyoza (6 pcs)', 1, 180.00),
-- Order 14: Tito Roy's (preparing) — Pedro orders Pepperoni(450) = 450
(27, 14, 'Pepperoni Overload Pizza', 1, 450.00),
-- Order 15: Manila Fiesta (pending) — Anna orders Halo-Halo(150) = 150
(28, 15, 'Halo-Halo Supreme', 1, 150.00),
-- Order 16: Green Life (preparing) — Mike orders Buddha(280) = 280
(29, 16, 'Quinoa Buddha Bowl', 1, 280.00),
-- Order 17: Lola's (pending) — Juan orders 2x Pandesal(360) + Ensaymada(85) = 445
(30, 17, 'Ube Cheese Pandesal (Box of 6)', 2, 180.00),
(31, 17, 'Ensaymada', 1, 85.00),
-- Order 18: Tokyo Zen (delivering) — Rosa orders Ramen(320) = 320
(32, 18, 'Ramen Tonkotsu', 1, 320.00),
-- Order 19: Tito Roy's (cancelled) — Pedro orders Hawaiian(400) = 400
(33, 19, 'Hawaiian Delight', 1, 400.00);
