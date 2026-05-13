package com.example.backend.controller;

import com.example.backend.model.Order;
import com.example.backend.model.User;
import com.example.backend.repository.OrderRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.repository.RestaurantRepository;
import com.example.backend.model.Restaurant;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:4200")
public class OrderController {
    @Autowired OrderRepository orderRepository;
    @Autowired UserRepository userRepository;
    @Autowired RestaurantRepository restaurantRepository;

    @GetMapping
    public ResponseEntity<?> getUserOrders() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetails) {
            String email = ((UserDetails) principal).getUsername();
            User user = userRepository.findByEmail(email).orElse(null);
            if (user != null) {
                return ResponseEntity.ok(orderRepository.findByUserId(user.getId()));
            }
        }
        return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
    }

    @PostMapping
    public ResponseEntity<?> placeOrder(@RequestBody Order orderRequest) {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetails) {
            String email = ((UserDetails) principal).getUsername();
            User user = userRepository.findByEmail(email).orElse(null);
            if (user != null) {
                orderRequest.setUser(user);
                orderRequest.setOrderTime(LocalDateTime.now());
                orderRequest.setStatus("PENDING");
                
                if (orderRequest.getRestaurant() != null && orderRequest.getRestaurant().getId() != null) {
                    Restaurant rest = restaurantRepository.findById(orderRequest.getRestaurant().getId()).orElse(null);
                    orderRequest.setRestaurant(rest);
                }

                if (orderRequest.getItems() != null) {
                    orderRequest.getItems().forEach(item -> item.setOrder(orderRequest));
                }
                Order savedOrder = orderRepository.save(orderRequest);
                return ResponseEntity.ok(savedOrder);
            }
        }
        return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
    }
}
