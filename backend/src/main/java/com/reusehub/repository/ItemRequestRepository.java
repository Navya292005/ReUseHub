package com.reusehub.repository;

import com.reusehub.entity.ItemRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ItemRequestRepository
        extends JpaRepository<ItemRequest, Long> {

    // Delete all requests associated with an item
    void deleteByItemId(Long itemId);

    // Check whether a request already exists
    boolean existsByItemIdAndRequesterIdAndStatus(
            Long itemId,
            Long requesterId,
            String status
    );

    // Get requests received by an owner
    List<ItemRequest> findByOwnerId(Long ownerId);

    // Get requests made by a student
    List<ItemRequest> findByRequesterId(Long requesterId);
}