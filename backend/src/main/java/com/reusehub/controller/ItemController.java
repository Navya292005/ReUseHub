
package com.reusehub.controller;

import com.reusehub.dto.AddItemRequest;
import com.reusehub.entity.Item;
import com.reusehub.service.ItemService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemService itemService;

    public ItemController(ItemService itemService) {
        this.itemService = itemService;
    }

    @PostMapping("/add")
    public ResponseEntity<Item> addItem(
            @Valid @RequestBody AddItemRequest request) {

        return ResponseEntity.ok(itemService.addItem(request));
    }

    @GetMapping("/available")
    public ResponseEntity<List<Item>> getAvailableItems() {

        return ResponseEntity.ok(itemService.getAvailableItems());
    }

    @GetMapping("/my-items")
    public ResponseEntity<List<Item>> getMyItems() {

        return ResponseEntity.ok(itemService.getMyItems());
    }

    @PutMapping("/{itemId}")
    public ResponseEntity<Item> updateMyItem(
            @PathVariable Long itemId,
            @Valid @RequestBody AddItemRequest request) {

        return ResponseEntity.ok(
                itemService.updateMyItem(itemId, request)
        );
    }

    @DeleteMapping("/{itemId}")
    public ResponseEntity<String> deleteMyItem(
            @PathVariable Long itemId) {

        itemService.deleteMyItem(itemId);

        return ResponseEntity.ok("Item deleted successfully");
    }
}
