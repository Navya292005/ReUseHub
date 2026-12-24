package com.reusehub.dto;

public class UserDTO {

    private Long id;
    private String name;
    private String email;
    private String department;
    private String role;

    public UserDTO() {
    }

    public UserDTO(Long id, String name, String email,
                   String department, String role) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.department = department;
        this.role = role;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getDepartment() {
        return department;
    }

    public String getRole() {
        return role;
    }
}