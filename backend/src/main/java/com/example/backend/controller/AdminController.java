package com.example.backend.controller;

import com.example.backend.model.*;
import com.example.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
public class AdminController {

    @Autowired private OrderRepository orderRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private RestaurantRepository restaurantRepository;
    @Autowired private FoodItemRepository foodItemRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private boolean isAdmin() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetails userDetails) {
            return userDetails.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        }
        return false;
    }

    // ─── Orders ──────────────────────────────────────────────────────────

    @GetMapping("/orders")
    public ResponseEntity<?> getAllOrders() {
        if (!isAdmin()) return ResponseEntity.status(403).body(Map.of("message", "Forbidden - Admins only"));
        List<Order> orders = orderRepository.findAll();
        orders.sort((a, b) -> {
            if (b.getOrderTime() == null) return -1;
            if (a.getOrderTime() == null) return 1;
            return b.getOrderTime().compareTo(a.getOrderTime());
        });
        return ResponseEntity.ok(orders);
    }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        if (!isAdmin()) return ResponseEntity.status(403).body(Map.of("message", "Forbidden"));
        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            order.setStatus(body.get("status"));
            orderRepository.save(order);
            return ResponseEntity.ok(order);
        }
        return ResponseEntity.status(404).body(Map.of("message", "Order not found"));
    }

    // ─── Users ───────────────────────────────────────────────────────────

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        if (!isAdmin()) return ResponseEntity.status(403).body(Map.of("message", "Forbidden"));
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody Map<String, String> body) {
        if (!isAdmin()) return ResponseEntity.status(403).body(Map.of("message", "Forbidden"));
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) return ResponseEntity.status(404).body(Map.of("message", "User not found"));

        User user = userOpt.get();
        if (body.containsKey("name")) user.setName(body.get("name"));
        if (body.containsKey("email")) user.setEmail(body.get("email"));
        if (body.containsKey("role")) user.setRole(body.get("role"));
        if (body.containsKey("password") && !body.get("password").isEmpty()) {
            user.setPassword(passwordEncoder.encode(body.get("password")));
        }
        userRepository.save(user);
        return ResponseEntity.ok(user);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        if (!isAdmin()) return ResponseEntity.status(403).body(Map.of("message", "Forbidden"));
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "User deleted"));
        }
        return ResponseEntity.status(404).body(Map.of("message", "User not found"));
    }

    // ─── Restaurant Account Creation ─────────────────────────────────────
    // Creates a restaurant owner user + their restaurant in one step

    @PostMapping("/restaurants")
    public ResponseEntity<?> createRestaurantAccount(@RequestBody Map<String, String> body) {
        if (!isAdmin()) return ResponseEntity.status(403).body(Map.of("message", "Forbidden"));

        String email = body.get("email");
        String name = body.get("ownerName");
        String password = body.get("password");
        String restaurantName = body.get("restaurantName");
        String image = body.getOrDefault("image", "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80");
        String tags = body.getOrDefault("tags", "");
        String deliveryTime = body.getOrDefault("deliveryTime", "25-40 min");

        if (email == null || restaurantName == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "email, password, ownerName, and restaurantName are required"));
        }
        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already in use"));
        }

        // Create owner user
        User owner = new User();
        owner.setEmail(email);
        owner.setName(name != null ? name : "Restaurant Owner");
        owner.setPassword(passwordEncoder.encode(password));
        owner.setRole("ROLE_RESTAURANT");
        owner = userRepository.save(owner);

        // Create restaurant linked to owner
        Restaurant restaurant = new Restaurant();
        restaurant.setName(restaurantName);
        restaurant.setImage(image);
        restaurant.setRating(4.5);
        restaurant.setDeliveryTime(deliveryTime);
        restaurant.setTags(tags);
        restaurant.setOwner(owner);
        restaurant = restaurantRepository.save(restaurant);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Restaurant account created successfully");
        response.put("owner", Map.of("id", owner.getId(), "email", owner.getEmail(), "name", owner.getName()));
        response.put("restaurant", Map.of("id", restaurant.getId(), "name", restaurant.getName()));
        return ResponseEntity.ok(response);
    }

    // ─── Restaurants ─────────────────────────────────────────────────────

    @GetMapping("/restaurants")
    public ResponseEntity<?> getAllRestaurants() {
        if (!isAdmin()) return ResponseEntity.status(403).body(Map.of("message", "Forbidden"));
        List<Restaurant> restaurants = restaurantRepository.findAll();
        List<Map<String, Object>> enriched = restaurants.stream().map(r -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", r.getId());
            map.put("name", r.getName());
            map.put("image", r.getImage());
            map.put("rating", r.getRating());
            map.put("deliveryTime", r.getDeliveryTime());
            map.put("tags", r.getTags());
            map.put("owner", r.getOwner());
            map.put("menuItemCount", foodItemRepository.findByRestaurantId(r.getId()).size());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(enriched);
    }

    // ─── Categories ──────────────────────────────────────────────────────

    @GetMapping("/categories")
    public ResponseEntity<?> getAllCategories() {
        if (!isAdmin()) return ResponseEntity.status(403).body(Map.of("message", "Forbidden"));
        return ResponseEntity.ok(categoryRepository.findAll());
    }

    // ─── Platform Metrics ────────────────────────────────────────────────

    @GetMapping("/metrics")
    public ResponseEntity<?> getPlatformMetrics() {
        if (!isAdmin()) return ResponseEntity.status(403).body(Map.of("message", "Forbidden"));

        List<Order> allOrders = orderRepository.findAll();

        double totalRevenue = allOrders.stream()
                .filter(o -> "COMPLETED".equals(o.getStatus()))
                .mapToDouble(Order::getTotalAmount)
                .sum();

        double todayRevenue = allOrders.stream()
                .filter(o -> "COMPLETED".equals(o.getStatus())
                        && o.getOrderTime() != null
                        && o.getOrderTime().toLocalDate().equals(LocalDateTime.now().toLocalDate()))
                .mapToDouble(Order::getTotalAmount)
                .sum();

        long pendingOrders = allOrders.stream()
                .filter(o -> "PENDING".equals(o.getStatus()))
                .count();

        long totalUsers = userRepository.count();
        long totalRestaurants = restaurantRepository.count();

        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("totalRevenue", totalRevenue);
        metrics.put("todayRevenue", todayRevenue);
        metrics.put("totalOrders", allOrders.size());
        metrics.put("pendingOrders", pendingOrders);
        metrics.put("totalUsers", totalUsers);
        metrics.put("totalRestaurants", totalRestaurants);

        return ResponseEntity.ok(metrics);
    }
}
