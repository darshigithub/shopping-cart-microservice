package com.shoppingcart.inventory.repository;
import com.shoppingcart.inventory.entity.*; import java.time.Instant; import java.util.*; import org.springframework.data.jpa.repository.JpaRepository;
public interface StockReservationRepository extends JpaRepository<StockReservation,UUID>{ List<StockReservation> findByStatusAndExpiresAtBefore(ReservationStatus status,Instant expiry); }
