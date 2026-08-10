package com.crm.backend.deal.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateDealRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    private Long contactId;

    @NotNull(message = "Value is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Value must be positive")
    private BigDecimal value;

    @NotNull(message = "Probability is required")
    @Min(value = 0, message = "Probability cannot be less than 0")
    @Max(value = 100, message = "Probability cannot be more than 100")
    private Integer probability;

    private LocalDate closeDate;

    private String lossReason;

    private Long assignedToId;
}


