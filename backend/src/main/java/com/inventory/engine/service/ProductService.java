package com.inventory.engine.service;

import com.inventory.engine.dto.ProductRequest;
import com.inventory.engine.entity.Product;
import com.inventory.engine.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found: " + id));
    }

    public Product createProduct(ProductRequest request) {
        productRepository.findBySku(request.getSku()).ifPresent(p -> {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "SKU already exists: " + request.getSku());
        });

        Product product = new Product();
        product.setSku(request.getSku());
        product.setName(request.getName());
        product.setCategory(request.getCategory());
        product.setBasePrice(request.getBasePrice());
        product.setMinPriceFloor(request.getMinPriceFloor());
        return productRepository.save(product);
    }
}
