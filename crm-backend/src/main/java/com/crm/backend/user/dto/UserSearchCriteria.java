package com.crm.backend.user.dto;

import com.crm.backend.auth.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserSearchCriteria {

    private String name;
    private String email;
    private Role role;
    private Boolean status;
}


