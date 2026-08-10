package com.crm.backend.customer.dto;

import com.crm.backend.customer.entity.CustomerStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

/**
 * DTO for changing a customer's lifecycle status.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChangeCustomerStatusRequest {

    @NotNull(message = "Status is required")
    private CustomerStatus status;
}


