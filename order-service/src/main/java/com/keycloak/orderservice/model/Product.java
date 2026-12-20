package com.keycloak.orderservice.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.*;

@Getter @Setter @Builder @ToString @AllArgsConstructor @NoArgsConstructor
public class Product {
    private String id;
    private String name;
    private double price;
    private int quantity;
}
