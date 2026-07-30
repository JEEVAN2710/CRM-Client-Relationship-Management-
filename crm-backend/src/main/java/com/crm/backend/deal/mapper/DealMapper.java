package com.crm.backend.deal.mapper;

import com.crm.backend.deal.dto.CreateDealRequest;
import com.crm.backend.deal.dto.DealResponse;
import com.crm.backend.deal.dto.DealSummaryResponse;
import com.crm.backend.deal.dto.UpdateDealRequest;
import com.crm.backend.deal.entity.Deal;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class DealMapper {

    public Deal toEntity(CreateDealRequest request) {
        if (request == null) {
            return null;
        }

        return Deal.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .value(request.getValue())
                .probability(request.getProbability())
                .closeDate(request.getCloseDate())
                .build();
    }

    public DealResponse toResponse(Deal deal) {
        if (deal == null) {
            return null;
        }

        return DealResponse.builder()
                .id(deal.getId())
                .dealCode(deal.getDealCode())
                .title(deal.getTitle())
                .description(deal.getDescription())
                .customerId(deal.getCustomer() != null ? deal.getCustomer().getId() : null)
                .customerName(deal.getCustomer() != null ? deal.getCustomer().getCompanyName() : null)
                .contactId(deal.getContact() != null ? deal.getContact().getId() : null)
                .contactName(deal.getContact() != null ? (deal.getContact().getFirstName() + " " + deal.getContact().getLastName()).trim() : null)
                .value(deal.getValue())
                .probability(deal.getProbability())
                .expectedRevenue(deal.getExpectedRevenue())
                .stage(deal.getStage())
                .closeDate(deal.getCloseDate())
                .actualCloseDate(deal.getActualCloseDate())
                .status(deal.getStatus())
                .lossReason(deal.getLossReason())
                .assignedToId(deal.getAssignedTo() != null ? deal.getAssignedTo().getId() : null)
                .assignedToName(deal.getAssignedTo() != null ? (deal.getAssignedTo().getFirstName() + " " + deal.getAssignedTo().getLastName()).trim() : null)
                .createdAt(deal.getCreatedAt())
                .updatedAt(deal.getUpdatedAt())
                .build();
    }

    public DealSummaryResponse toSummaryResponse(Deal deal) {
        if (deal == null) {
            return null;
        }

        return DealSummaryResponse.builder()
                .id(deal.getId())
                .dealCode(deal.getDealCode())
                .title(deal.getTitle())
                .customerName(deal.getCustomer() != null ? deal.getCustomer().getCompanyName() : null)
                .value(deal.getValue())
                .probability(deal.getProbability())
                .expectedRevenue(deal.getExpectedRevenue())
                .stage(deal.getStage())
                .closeDate(deal.getCloseDate())
                .assignedToName(deal.getAssignedTo() != null ? (deal.getAssignedTo().getFirstName() + " " + deal.getAssignedTo().getLastName()).trim() : null)
                .status(deal.getStatus())
                .createdAt(deal.getCreatedAt())
                .build();
    }

    public void updateEntityFromRequest(UpdateDealRequest request, Deal deal) {
        if (request == null || deal == null) {
            return;
        }

        deal.setTitle(request.getTitle());
        deal.setDescription(request.getDescription());
        deal.setValue(request.getValue());
        deal.setProbability(request.getProbability());
        deal.setCloseDate(request.getCloseDate());
        
        if (request.getLossReason() != null) {
            deal.setLossReason(request.getLossReason());
        }
    }

    public List<DealSummaryResponse> toSummaryResponseList(List<Deal> deals) {
        if (deals == null) {
            return null;
        }
        return deals.stream()
                .map(this::toSummaryResponse)
                .collect(Collectors.toList());
    }
}
