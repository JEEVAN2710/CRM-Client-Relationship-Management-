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

        Long custId = null;
        String custName = null;
        try {
            if (deal.getCustomer() != null) {
                custId = deal.getCustomer().getId();
                custName = deal.getCustomer().getCompanyName();
            }
        } catch (Exception ignored) {}

        Long contId = null;
        String contName = null;
        try {
            if (deal.getContact() != null) {
                contId = deal.getContact().getId();
                String fn = deal.getContact().getFirstName() != null ? deal.getContact().getFirstName() : "";
                String ln = deal.getContact().getLastName() != null ? deal.getContact().getLastName() : "";
                contName = (fn + " " + ln).trim();
            }
        } catch (Exception ignored) {}

        Long assigneeId = null;
        String assigneeName = null;
        try {
            if (deal.getAssignedTo() != null) {
                assigneeId = deal.getAssignedTo().getId();
                String fn = deal.getAssignedTo().getFirstName() != null ? deal.getAssignedTo().getFirstName() : "";
                String ln = deal.getAssignedTo().getLastName() != null ? deal.getAssignedTo().getLastName() : "";
                assigneeName = (fn + " " + ln).trim();
            }
        } catch (Exception ignored) {}

        return DealResponse.builder()
                .id(deal.getId())
                .dealCode(deal.getDealCode())
                .title(deal.getTitle())
                .description(deal.getDescription())
                .customerId(custId)
                .customerName(custName)
                .contactId(contId)
                .contactName(contName)
                .value(deal.getValue())
                .probability(deal.getProbability())
                .expectedRevenue(deal.getExpectedRevenue())
                .stage(deal.getStage())
                .closeDate(deal.getCloseDate())
                .actualCloseDate(deal.getActualCloseDate())
                .status(deal.getStatus())
                .lossReason(deal.getLossReason())
                .assignedToId(assigneeId)
                .assignedToName(assigneeName)
                .createdAt(deal.getCreatedAt())
                .updatedAt(deal.getUpdatedAt())
                .build();
    }

    public DealSummaryResponse toSummaryResponse(Deal deal) {
        if (deal == null) {
            return null;
        }

        String custName = null;
        try {
            if (deal.getCustomer() != null) {
                custName = deal.getCustomer().getCompanyName();
            }
        } catch (Exception ignored) {}

        String assigneeName = null;
        try {
            if (deal.getAssignedTo() != null) {
                String fn = deal.getAssignedTo().getFirstName() != null ? deal.getAssignedTo().getFirstName() : "";
                String ln = deal.getAssignedTo().getLastName() != null ? deal.getAssignedTo().getLastName() : "";
                assigneeName = (fn + " " + ln).trim();
            }
        } catch (Exception ignored) {}

        return DealSummaryResponse.builder()
                .id(deal.getId())
                .dealCode(deal.getDealCode())
                .title(deal.getTitle())
                .customerName(custName)
                .value(deal.getValue())
                .probability(deal.getProbability())
                .expectedRevenue(deal.getExpectedRevenue())
                .stage(deal.getStage())
                .closeDate(deal.getCloseDate())
                .assignedToName(assigneeName)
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


