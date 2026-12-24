
package com.reusehub.service;

import com.reusehub.entity.Item;
import com.reusehub.entity.ItemRequest;
import com.reusehub.entity.User;
import com.reusehub.repository.ItemRepository;
import com.reusehub.repository.ItemRequestRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ItemRequestService {

    private final ItemRequestRepository itemRequestRepository;
    private final ItemRepository itemRepository;

    public ItemRequestService(
            ItemRequestRepository itemRequestRepository,
            ItemRepository itemRepository) {

        this.itemRequestRepository = itemRequestRepository;
        this.itemRepository = itemRepository;
    }

    private User getLoggedInUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !(authentication.getPrincipal() instanceof User)) {
            throw new RuntimeException("Please login first");
        }

        return (User) authentication.getPrincipal();
    }

    // Request an item
    @Transactional
    public ItemRequest requestItem(Long itemId) {

        User requester = getLoggedInUser();

        Item item = itemRepository.findById(itemId)
                .orElseThrow(() ->
                        new RuntimeException("Item not found"));

        if (!"AVAILABLE".equals(item.getStatus())) {
            throw new RuntimeException("This item is not available");
        }

        if (item.getOwner().getId().equals(requester.getId())) {
            throw new RuntimeException("You cannot request your own item");
        }

        boolean alreadyRequested =
                itemRequestRepository.existsByItemIdAndRequesterIdAndStatus(
                        itemId, requester.getId(), "PENDING");

        if (alreadyRequested) {
            throw new RuntimeException(
                    "You have already requested this item");
        }

        ItemRequest request = new ItemRequest();
        request.setItem(item);
        request.setRequester(requester);
        request.setOwner(item.getOwner());
        request.setStatus("PENDING");

        return itemRequestRepository.save(request);
    }

    // Get requests received by logged-in owner
    public List<ItemRequest> getRequestsForOwner() {

        User owner = getLoggedInUser();

        return itemRequestRepository.findByOwnerId(owner.getId());
    }

    // Get requests sent by logged-in student
    public List<ItemRequest> getMyRequests() {

        User requester = getLoggedInUser();

        return itemRequestRepository.findByRequesterId(requester.getId());
    }

    // Accept or reject a request
    @Transactional
    public ItemRequest updateRequestStatus(
            Long requestId,
            String status) {

        User owner = getLoggedInUser();

        ItemRequest request = itemRequestRepository.findById(requestId)
                .orElseThrow(() ->
                        new RuntimeException("Request not found"));

        if (!request.getOwner().getId().equals(owner.getId())) {
            throw new RuntimeException(
                    "You are not allowed to manage this request");
        }

        if (!"PENDING".equals(request.getStatus())) {
            throw new RuntimeException(
                    "This request has already been processed");
        }

        if (!"ACCEPTED".equals(status) &&
                !"REJECTED".equals(status)) {
            throw new RuntimeException("Invalid request status");
        }

        Item item = request.getItem();

        if ("ACCEPTED".equals(status)) {

            if (!"AVAILABLE".equals(item.getStatus())) {
                throw new RuntimeException(
                        "This item is no longer available");
            }

            item.setStatus("UNAVAILABLE");
            itemRepository.save(item);
        }

        request.setStatus(status);

        return itemRequestRepository.save(request);
    }
}
