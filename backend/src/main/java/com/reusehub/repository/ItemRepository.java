
package com.reusehub.repository;

import com.reusehub.entity.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {

    List<Item> findByStatus(String status);

    List<Item> findByOwnerId(Long ownerId);

    long deleteByIdAndOwnerId(Long id, Long ownerId);
}
