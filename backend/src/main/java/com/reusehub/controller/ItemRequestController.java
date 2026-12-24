
package com.reusehub.controller;

import com.reusehub.entity.ItemRequest;
import com.reusehub.service.ItemRequestService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/requests")
@CrossOrigin(origins = "http://localhost:5173")
public class ItemRequestController {

    private final ItemRequestService itemRequestService;

    public ItemRequestController(ItemRequestService itemRequestService) {
        this.itemRequestService = itemRequestService;
    }

    // Request an item
    @PostMapping("/item/{itemId}")
    public ResponseEntity<?> requestItem(
            @PathVariable Long itemId) {

        try {
            ItemRequest request =
                    itemRequestService.requestItem(itemId);

            return ResponseEntity.ok(request);

        } catch (RuntimeException e) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }

    // Get requests received by logged-in owner
    @GetMapping("/owner")
    public ResponseEntity<List<ItemRequest>> getRequestsForOwner() {

        return ResponseEntity.ok(
                itemRequestService.getRequestsForOwner()
        );
    }

    // Get requests sent by logged-in student
    @GetMapping("/requester")
    public ResponseEntity<List<ItemRequest>> getMyRequests() {

        return ResponseEntity.ok(
                itemRequestService.getMyRequests()
        );
    }

    // Accept a request
    @PutMapping("/{requestId}/accept")
    public ResponseEntity<ItemRequest> acceptRequest(
            @PathVariable Long requestId) {

        return ResponseEntity.ok(
                itemRequestService.updateRequestStatus(
                        requestId, "ACCEPTED")
        );
    }

    // Reject a request
    @PutMapping("/{requestId}/reject")
    public ResponseEntity<ItemRequest> rejectRequest(
            @PathVariable Long requestId) {

        return ResponseEntity.ok(
                itemRequestService.updateRequestStatus(
                        requestId, "REJECTED")
        );
    }
}
