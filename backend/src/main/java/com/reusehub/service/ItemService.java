
package com.reusehub.service;

import com.reusehub.dto.AddItemRequest;
import com.reusehub.entity.Item;
import com.reusehub.entity.User;
import com.reusehub.repository.ItemRepository;
import com.reusehub.repository.ItemRequestRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ItemService {

    private final ItemRepository itemRepository;
    private final ItemRequestRepository itemRequestRepository;

    public ItemService(ItemRepository itemRepository,
                       ItemRequestRepository itemRequestRepository) {

        this.itemRepository = itemRepository;
        this.itemRequestRepository = itemRequestRepository;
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

    public Item addItem(AddItemRequest request) {

        User owner = getLoggedInUser();

        Item item = new Item();
        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setItemCondition(request.getItemCondition());
        item.setStatus("AVAILABLE");
        item.setOwner(owner);

        return itemRepository.save(item);
    }

    public List<Item> getAvailableItems() {
        return itemRepository.findByStatus("AVAILABLE");
    }

    public List<Item> getMyItems() {

        User owner = getLoggedInUser();

        return itemRepository.findByOwnerId(owner.getId());
    }

    @Transactional
    public Item updateMyItem(Long itemId, AddItemRequest request) {

        User owner = getLoggedInUser();

        Item item = itemRepository.findById(itemId)
                .orElseThrow(() ->
                        new RuntimeException("Item not found"));

        if (!item.getOwner().getId().equals(owner.getId())) {
            throw new RuntimeException(
                    "You are not authorized to edit this item");
        }

        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setItemCondition(request.getItemCondition());

        return itemRepository.save(item);
    }

    @Transactional
    public void deleteMyItem(Long itemId) {

        User owner = getLoggedInUser();

        Item item = itemRepository.findById(itemId)
                .orElseThrow(() ->
                        new RuntimeException("Item not found"));

        if (!item.getOwner().getId().equals(owner.getId())) {
            throw new RuntimeException(
                    "You are not authorized to delete this item");
        }

        itemRequestRepository.deleteByItemId(itemId);
        itemRepository.delete(item);
    }
}
