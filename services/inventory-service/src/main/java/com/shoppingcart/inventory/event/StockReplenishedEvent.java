package com.shoppingcart.inventory.event;
import java.time.Instant; import java.util.*;
public record StockReplenishedEvent(UUID eventId,String eventType,Instant occurredAt,Long productId,int addedQuantity,int availableQuantity,List<String> recipientEmails){ public static StockReplenishedEvent create(Long productId,int added,int available,List<String> emails){return new StockReplenishedEvent(UUID.randomUUID(),"STOCK_REPLENISHED",Instant.now(),productId,added,available,List.copyOf(emails));} }
