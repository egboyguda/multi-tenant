package com.example.backend.controller;

import com.example.backend.model.FoodItem;
import com.example.backend.model.Order;
import com.example.backend.model.Restaurant;
import com.example.backend.model.User;
import com.example.backend.repository.FoodItemRepository;
import com.example.backend.repository.OrderRepository;
import com.example.backend.repository.RestaurantRepository;
import com.example.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/owner")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
public class OwnerController {
    
    @Autowired private OrderRepository orderRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private RestaurantRepository restaurantRepository;
    @Autowired private FoodItemRepository foodItemRepository;

    private Restaurant getAuthenticatedOwnerRestaurant() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetails) {
            String email = ((UserDetails) principal).getUsername();
            User user = userRepository.findByEmail(email).orElse(null);
            if (user != null && user.getRole().equals("ROLE_RESTAURANT")) {
                return restaurantRepository.findByOwnerId(user.getId()).orElse(null);
            }
        }
        return null;
    }

    // ─── Restaurant Info ─────────────────────────────────────────────────

    @GetMapping("/restaurant")
    public ResponseEntity<?> getRestaurantInfo() {
        Restaurant restaurant = getAuthenticatedOwnerRestaurant();
        if (restaurant == null) return ResponseEntity.status(403).body(Map.of("message", "No restaurant bound to owner"));

        Map<String, Object> info = new LinkedHashMap<>();
        info.put("id", restaurant.getId());
        info.put("name", restaurant.getName());
        info.put("image", restaurant.getImage());
        info.put("rating", restaurant.getRating());
        info.put("deliveryTime", restaurant.getDeliveryTime());
        info.put("tags", restaurant.getTags());
        return ResponseEntity.ok(info);
    }

    // ─── Orders ──────────────────────────────────────────────────────────

    @GetMapping("/orders")
    public ResponseEntity<?> getOwnerOrders() {
        Restaurant restaurant = getAuthenticatedOwnerRestaurant();
        if (restaurant == null) return ResponseEntity.status(403).body(Map.of("message", "No restaurant bound to owner"));
        
        List<Order> ownerOrders = orderRepository.findByRestaurantId(restaurant.getId());
        return ResponseEntity.ok(ownerOrders);
    }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Restaurant restaurant = getAuthenticatedOwnerRestaurant();
        if (restaurant == null) return ResponseEntity.status(403).body(Map.of("message", "Unauthorized"));
        
        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            if(!order.getRestaurant().getId().equals(restaurant.getId())) {
                return ResponseEntity.status(403).body(Map.of("message", "Order does not belong to your restaurant"));
            }
            order.setStatus(body.get("status"));
            orderRepository.save(order);
            return ResponseEntity.ok(order);
        }
        return ResponseEntity.status(404).body(Map.of("message", "Order not found"));
    }

    // ─── Metrics ─────────────────────────────────────────────────────────

    @GetMapping("/metrics")
    public ResponseEntity<?> getOwnerMetrics() {
        Restaurant restaurant = getAuthenticatedOwnerRestaurant();
        if (restaurant == null) return ResponseEntity.status(403).body(Map.of("message", "No restaurant bound"));

        List<Order> ownerOrders = orderRepository.findByRestaurantId(restaurant.getId());
        
        double totalSales = ownerOrders.stream()
                .filter(o -> "COMPLETED".equals(o.getStatus()))
                .mapToDouble(Order::getTotalAmount)
                .sum();
                
        double todaySales = ownerOrders.stream()
                .filter(o -> "COMPLETED".equals(o.getStatus()) && o.getOrderTime().toLocalDate().equals(LocalDateTime.now().toLocalDate()))
                .mapToDouble(Order::getTotalAmount)
                .sum();

        long pendingOrders = ownerOrders.stream()
                .filter(o -> "PENDING".equals(o.getStatus()))
                .count();

        long completedOrders = ownerOrders.stream()
                .filter(o -> "COMPLETED".equals(o.getStatus()))
                .count();

        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("totalSales", totalSales);
        metrics.put("todaySales", todaySales);
        metrics.put("totalOrders", ownerOrders.size());
        metrics.put("pendingOrders", pendingOrders);
        metrics.put("completedOrders", completedOrders);

        return ResponseEntity.ok(metrics);
    }

    // ─── Menu Management ─────────────────────────────────────────────────

    @GetMapping("/menu")
    public ResponseEntity<?> getMenu() {
        Restaurant restaurant = getAuthenticatedOwnerRestaurant();
        if (restaurant == null) return ResponseEntity.status(403).body(Map.of("message", "No restaurant bound"));

        List<FoodItem> items = foodItemRepository.findByRestaurantId(restaurant.getId());
        return ResponseEntity.ok(items);
    }

    @PostMapping("/food")
    public ResponseEntity<?> addFoodItem(@RequestBody FoodItem foodItem) {
        Restaurant restaurant = getAuthenticatedOwnerRestaurant();
        if (restaurant == null) return ResponseEntity.status(403).body(Map.of("message", "No restaurant bound"));
        
        foodItem.setRestaurant(restaurant);
        FoodItem saved = foodItemRepository.save(foodItem);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/food/{id}")
    public ResponseEntity<?> deleteFoodItem(@PathVariable Long id) {
        Restaurant restaurant = getAuthenticatedOwnerRestaurant();
        if (restaurant == null) return ResponseEntity.status(403).body(Map.of("message", "No restaurant bound"));

        Optional<FoodItem> itemOpt = foodItemRepository.findById(id);
        if (itemOpt.isPresent()) {
            FoodItem item = itemOpt.get();
            if (!item.getRestaurant().getId().equals(restaurant.getId())) {
                return ResponseEntity.status(403).body(Map.of("message", "Item does not belong to your restaurant"));
            }
            foodItemRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Menu item deleted"));
        }
        return ResponseEntity.status(404).body(Map.of("message", "Menu item not found"));
    }
    // ─── Edit Food Item ──────────────────────────────────────────────────

    @PutMapping("/food/{id}")
    public ResponseEntity<?> updateFoodItem(
            @PathVariable Long id,
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "image", required = false) org.springframework.web.multipart.MultipartFile imageFile) {
        
        Restaurant restaurant = getAuthenticatedOwnerRestaurant();
        if (restaurant == null) return ResponseEntity.status(403).body(Map.of("message", "No restaurant bound"));

        Optional<FoodItem> itemOpt = foodItemRepository.findById(id);
        if (itemOpt.isEmpty()) return ResponseEntity.status(404).body(Map.of("message", "Item not found"));

        FoodItem item = itemOpt.get();
        if (!item.getRestaurant().getId().equals(restaurant.getId())) {
            return ResponseEntity.status(403).body(Map.of("message", "Item does not belong to your restaurant"));
        }

        item.setName(name);
        item.setDescription(description);
        item.setPrice(price);
        if (category != null) item.setCategory(category);

        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                String uploadDir = System.getProperty("user.dir") + "/uploads/";
                java.io.File dir = new java.io.File(uploadDir);
                if (!dir.exists()) dir.mkdirs();
                String fileName = System.currentTimeMillis() + "_" + imageFile.getOriginalFilename()
                        .replaceAll("[^a-zA-Z0-9._-]", "_");
                java.io.File dest = new java.io.File(uploadDir + fileName);
                imageFile.transferTo(dest);
                item.setImage("/uploads/" + fileName);
            } catch (Exception e) {
                System.err.println("Image upload failed: " + e.getMessage());
            }
        }

        FoodItem saved = foodItemRepository.save(item);
        return ResponseEntity.ok(saved);
    }

    // ─── Image Upload ────────────────────────────────────────────────────

    @PostMapping("/food/with-image")
    public ResponseEntity<?> addFoodItemWithImage(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "image", required = false) org.springframework.web.multipart.MultipartFile imageFile) {
        
        Restaurant restaurant = getAuthenticatedOwnerRestaurant();
        if (restaurant == null) return ResponseEntity.status(403).body(Map.of("message", "No restaurant bound"));

        FoodItem foodItem = new FoodItem();
        foodItem.setName(name);
        foodItem.setDescription(description);
        foodItem.setPrice(price);
        foodItem.setCategory(category);
        foodItem.setRestaurant(restaurant);

        // Handle image upload
        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                String uploadDir = System.getProperty("user.dir") + "/uploads/";
                java.io.File dir = new java.io.File(uploadDir);
                if (!dir.exists()) dir.mkdirs();

                String fileName = System.currentTimeMillis() + "_" + imageFile.getOriginalFilename()
                        .replaceAll("[^a-zA-Z0-9._-]", "_");
                java.io.File dest = new java.io.File(uploadDir + fileName);
                imageFile.transferTo(dest);

                foodItem.setImage("/uploads/" + fileName);
            } catch (Exception e) {
                System.err.println("Image upload failed: " + e.getMessage());
            }
        }

        FoodItem saved = foodItemRepository.save(foodItem);
        return ResponseEntity.ok(saved);
    }
}

