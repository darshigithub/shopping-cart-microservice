package com.shoppingcart.inventory;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.shoppingcart.inventory.dto.InventoryDtos.ReservationLineRequest;
import com.shoppingcart.inventory.dto.InventoryDtos.ReservationRequest;
import com.shoppingcart.inventory.entity.InventoryItem;
import com.shoppingcart.inventory.entity.ReservationStatus;
import com.shoppingcart.inventory.entity.StockReservation;
import com.shoppingcart.inventory.exception.StockUnavailableException;
import com.shoppingcart.inventory.repository.InventoryItemRepository;
import com.shoppingcart.inventory.repository.StockReservationRepository;
import com.shoppingcart.inventory.repository.StockSubscriptionRepository;
import com.shoppingcart.inventory.service.InventoryService;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTests {

    @Mock InventoryItemRepository items;
    @Mock StockReservationRepository reservations;
    @Mock StockSubscriptionRepository subscriptions;
    @Mock ApplicationEventPublisher events;

    private InventoryService service;

    @BeforeEach
    void setUp() {
        service = new InventoryService(items, reservations, subscriptions, events, 10);
        when(reservations.findByStatusAndExpiresAtBefore(any(), any())).thenReturn(List.of());
    }

    @Test
    void reservationMovesStockFromAvailableToReservedAndConfirmationConsumesIt() {
        InventoryItem item = new InventoryItem(42L, 10);
        when(items.lockAllByProductIds(any())).thenReturn(List.of(item));

        var response = service.reserve(new ReservationRequest(List.of(
                new ReservationLineRequest(42L, 2),
                new ReservationLineRequest(42L, 1))));

        assertEquals("RESERVED", response.status());
        assertEquals(7, item.getAvailableQuantity());
        assertEquals(3, item.getReservedQuantity());

        ArgumentCaptor<StockReservation> saved = ArgumentCaptor.forClass(StockReservation.class);
        verify(reservations).save(saved.capture());
        when(reservations.findById(response.reservationId())).thenReturn(Optional.of(saved.getValue()));

        var confirmed = service.confirm(response.reservationId());

        assertEquals("CONFIRMED", confirmed.status());
        assertEquals(ReservationStatus.CONFIRMED, saved.getValue().getStatus());
        assertEquals(7, item.getAvailableQuantity());
        assertEquals(0, item.getReservedQuantity());
    }

    @Test
    void reservationRejectsInsufficientStockWithoutPersistingAReservation() {
        InventoryItem item = new InventoryItem(42L, 2);
        when(items.lockAllByProductIds(any())).thenReturn(List.of(item));

        assertThrows(StockUnavailableException.class, () -> service.reserve(
                new ReservationRequest(List.of(new ReservationLineRequest(42L, 3)))));

        assertEquals(2, item.getAvailableQuantity());
        assertEquals(0, item.getReservedQuantity());
        verify(reservations, never()).save(any());
    }
}
