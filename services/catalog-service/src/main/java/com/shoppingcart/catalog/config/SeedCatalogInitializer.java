package com.shoppingcart.catalog.config;

import com.shoppingcart.catalog.entity.Product;
import com.shoppingcart.catalog.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(prefix = "app.seed", name = "enabled", havingValue = "true", matchIfMissing = true)
public class SeedCatalogInitializer implements ApplicationRunner {
    private final ProductRepository repository;
    public SeedCatalogInitializer(ProductRepository repository) { this.repository = repository; }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        List<Product> products = List.of(
                product("Apple iPhone 15", "Mobiles", "128GB smartphone with an advanced camera system.", "69999", "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=80"),
                product("Samsung Galaxy S24", "Mobiles", "Premium Android phone with a bright AMOLED display.", "74999", "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=900&q=80"),
                product("OnePlus 12R", "Mobiles", "Fast charging performance phone for daily use.", "39999", "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80"),
                product("Google Pixel 8", "Mobiles", "Clean Android experience with computational photography.", "62999", "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=900&q=80"),
                product("Dell Inspiron 15", "Laptops", "15-inch laptop for work, study, and entertainment.", "58999", "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80"),
                product("MacBook Air M3", "Laptops", "Lightweight laptop with all-day battery life.", "114999", "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80"),
                product("Lenovo ThinkPad E14", "Laptops", "Reliable business laptop with a comfortable keyboard.", "69999", "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=900&q=80"),
                product("ASUS TUF Gaming F15", "Laptops", "Gaming laptop with dedicated graphics.", "82999", "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80"),
                product("Sony WH-1000XM5", "Audio", "Wireless noise-cancelling headphones.", "29990", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80"),
                product("JBL Flip 6", "Audio", "Portable waterproof Bluetooth speaker.", "11999", "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80"),
                product("Apple AirPods Pro", "Audio", "In-ear audio with active noise cancellation.", "24900", "https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?auto=format&fit=crop&w=900&q=80"),
                product("Bose SoundLink Flex", "Audio", "Portable speaker with rich balanced sound.", "15900", "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80"),
                product("Samsung 55-inch 4K Smart TV", "Electronics", "Crystal-clear 4K television for the living room.", "54999", "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=80"),
                product("LG 1.5 Ton Inverter AC", "Home Appliances", "Energy-efficient cooling for medium rooms.", "42999", "https://images.unsplash.com/photo-1631545806609-1b3a6923a0f7?auto=format&fit=crop&w=900&q=80"),
                product("Philips Air Fryer", "Home Appliances", "Rapid air cooking for crisp everyday meals.", "8999", "https://images.unsplash.com/photo-1585515656973-4b8d57a9cf38?auto=format&fit=crop&w=900&q=80"),
                product("Dyson V8 Vacuum", "Home Appliances", "Cord-free vacuum for quick whole-home cleaning.", "32999", "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=900&q=80"),
                product("Logitech MX Master 3S", "Accessories", "Ergonomic wireless productivity mouse.", "9995", "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80"),
                product("Samsung T7 SSD 1TB", "Accessories", "Fast portable solid-state storage.", "8499", "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=900&q=80"),
                product("Anker 65W USB-C Charger", "Accessories", "Compact charger for laptops and phones.", "3999", "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80"),
                product("Belkin MagSafe Power Bank", "Accessories", "Magnetic portable charging for compatible phones.", "5999", "https://images.unsplash.com/photo-1609592424824-8e48d1bf16b0?auto=format&fit=crop&w=900&q=80"),
                product("Nike Air Max 270", "Men", "Comfortable everyday sneakers with visible cushioning.", "12995", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80"),
                product("Adidas Ultraboost Light", "Men", "Responsive running shoes for daily miles.", "16999", "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=80"),
                product("Puma RS-X Sneakers", "Men", "Retro-inspired sneakers with a bold silhouette.", "7999", "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=80"),
                product("Levi's 511 Slim Jeans", "Men", "Classic slim-fit denim for everyday wear.", "3499", "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80"),
                product("Zara Linen Blend Dress", "Women", "Breathable midi dress for warm days.", "4999", "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80"),
                product("H&M Cotton Shirt", "Women", "Soft tailored shirt for versatile styling.", "1999", "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80"),
                product("Biba Printed Kurta", "Women", "Comfortable printed kurta for everyday occasions.", "2499", "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80"),
                product("Titan Raga Watch", "Women", "Elegant analogue watch with a refined finish.", "6995", "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80"),
                product("Nivea Soft Moisturizer", "Beauty", "Light daily moisturizer for soft hydrated skin.", "399", "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80"),
                product("Maybelline Fit Me Foundation", "Beauty", "Natural-looking liquid foundation.", "649", "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80"),
                product("The Ordinary Niacinamide", "Beauty", "Lightweight facial serum for daily skincare.", "850", "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80"),
                product("L'Oreal Paris Shampoo", "Beauty", "Nourishing shampoo for everyday hair care.", "599", "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=900&q=80"),
                product("Yonex Badminton Racket", "Sports", "Balanced racket for club players.", "3499", "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=80"),
                product("Nivia Football", "Sports", "Durable training football with textured grip.", "1199", "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=80"),
                product("Decathlon Yoga Mat", "Sports", "Non-slip exercise mat for home practice.", "999", "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80"),
                product("Vector X Dumbbell Set", "Sports", "Adjustable dumbbells for home strength training.", "4999", "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80"),
                product("Prestige Pressure Cooker", "Home & Kitchen", "Stainless steel pressure cooker for quick meals.", "2499", "https://images.unsplash.com/photo-1584990347449-a3a9b1a14c3a?auto=format&fit=crop&w=900&q=80"),
                product("Milton Thermosteel Bottle", "Home & Kitchen", "Insulated bottle for hot or cold drinks.", "899", "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=900&q=80"),
                product("Wakefit Memory Foam Pillow", "Home & Kitchen", "Supportive pillow designed for comfortable sleep.", "1599", "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=900&q=80"),
                product("IKEA Study Desk", "Home & Kitchen", "Minimal desk for focused workspaces.", "7999", "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=80"),
                product("Canon EOS R50", "Electronics", "Compact mirrorless camera for creators.", "67999", "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80"),
                product("Kindle Paperwhite", "Electronics", "Glare-free e-reader with adjustable warm light.", "14999", "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80"),
                product("Xiaomi Robot Vacuum", "Home Appliances", "Smart vacuum with scheduled cleaning.", "24999", "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80"),
                product("Havells Ceiling Fan", "Home Appliances", "Energy-saving fan with remote control.", "4999", "https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=900&q=80"),
                product("Fastrack Backpack", "Accessories", "Water-resistant backpack for campus and commute.", "2299", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80"),
                product("Fire-Boltt Smartwatch", "Accessories", "Fitness and notification tracking on your wrist.", "3499", "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80"),
                product("Reebok Training Tee", "Men", "Breathable tee for workouts and training.", "1499", "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80"),
                product("Skechers Go Walk", "Women", "Lightweight walking shoes for everyday comfort.", "5999", "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80"),
                product("Lakme Lip Color", "Beauty", "Long-wear lip color with a smooth finish.", "499", "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80"),
                product("Cosco Cricket Bat", "Sports", "English willow practice bat for aspiring players.", "2999", "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=900&q=80"));
        products.stream().filter(product -> !repository.existsByName(product.getName())).forEach(repository::save);
    }

    private Product product(String name, String category, String description, String price, String imageUrl) {
        return new Product(name, category, description, new BigDecimal(price), imageUrl);
    }
}
