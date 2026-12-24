package com.reusehub.service;

import com.reusehub.dto.UserDTO;
import com.reusehub.entity.User;

public class UserMapper {

    public static UserDTO toDTO(User user) {

        return new UserDTO(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getDepartment(),
                user.getRole()
        );
    }
}