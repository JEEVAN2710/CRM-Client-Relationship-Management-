package com.crm.backend.lead.mapper;

import com.crm.backend.lead.dto.CreateLeadRequest;
import com.crm.backend.lead.dto.LeadResponse;
import com.crm.backend.lead.dto.LeadSummaryResponse;
import com.crm.backend.lead.dto.UpdateLeadRequest;
import com.crm.backend.lead.entity.Lead;
import org.springframework.stereotype.Component;

@Component
public class LeadMapper {

    public Lead toEntity(CreateLeadRequest request) {
        if (request == null) return null;
        
        return Lead.builder()
                .companyName(request.getCompanyName())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .website(request.getWebsite())
                .industry(request.getIndustry())
                .leadSource(request.getLeadSource())
                .estimatedValue(request.getEstimatedValue())
                .rating(request.getRating())
                .city(request.getCity())
                .state(request.getState())
                .country(request.getCountry())
                .description(request.getDescription())
                .build();
    }
    
    public void updateEntity(Lead lead, UpdateLeadRequest request) {
        if (request == null) return;
        
        lead.setCompanyName(request.getCompanyName());
        lead.setFirstName(request.getFirstName());
        lead.setLastName(request.getLastName());
        lead.setEmail(request.getEmail());
        lead.setPhone(request.getPhone());
        lead.setWebsite(request.getWebsite());
        lead.setIndustry(request.getIndustry());
        lead.setLeadSource(request.getLeadSource());
        lead.setEstimatedValue(request.getEstimatedValue());
        lead.setRating(request.getRating());
        lead.setCity(request.getCity());
        lead.setState(request.getState());
        lead.setCountry(request.getCountry());
        lead.setDescription(request.getDescription());
    }
    
    public LeadResponse toResponse(Lead lead) {
        if (lead == null) return null;
        
        return LeadResponse.builder()
                .id(lead.getId())
                .leadCode(lead.getLeadCode())
                .companyName(lead.getCompanyName())
                .firstName(lead.getFirstName())
                .lastName(lead.getLastName())
                .email(lead.getEmail())
                .phone(lead.getPhone())
                .website(lead.getWebsite())
                .industry(lead.getIndustry())
                .leadSource(lead.getLeadSource())
                .estimatedValue(lead.getEstimatedValue())
                .assignedToId(lead.getAssignedTo() != null ? lead.getAssignedTo().getId() : null)
                .assignedToName(lead.getAssignedTo() != null ? lead.getAssignedTo().getFirstName() + " " + lead.getAssignedTo().getLastName() : null)
                .status(lead.getStatus())
                .rating(lead.getRating())
                .city(lead.getCity())
                .state(lead.getState())
                .country(lead.getCountry())
                .description(lead.getDescription())
                .converted(lead.isConverted())
                .convertedDate(lead.getConvertedDate())
                .convertedCustomerId(lead.getConvertedCustomer() != null ? lead.getConvertedCustomer().getId() : null)
                .createdAt(lead.getCreatedAt())
                .updatedAt(lead.getUpdatedAt())
                .build();
    }
    
    public LeadSummaryResponse toSummaryResponse(Lead lead) {
        if (lead == null) return null;
        
        return LeadSummaryResponse.builder()
                .id(lead.getId())
                .leadCode(lead.getLeadCode())
                .companyName(lead.getCompanyName())
                .firstName(lead.getFirstName())
                .lastName(lead.getLastName())
                .email(lead.getEmail())
                .phone(lead.getPhone())
                .status(lead.getStatus())
                .rating(lead.getRating())
                .leadSource(lead.getLeadSource())
                .estimatedValue(lead.getEstimatedValue())
                .assignedToId(lead.getAssignedTo() != null ? lead.getAssignedTo().getId() : null)
                .assignedToName(lead.getAssignedTo() != null ? lead.getAssignedTo().getFirstName() + " " + lead.getAssignedTo().getLastName() : null)
                .converted(lead.isConverted())
                .createdAt(lead.getCreatedAt())
                .build();
    }
}
