package com.crm.backend.lead.service;

import com.crm.backend.common.PageResponse;
import com.crm.backend.lead.dto.*;
import org.springframework.data.domain.Pageable;

public interface LeadService {
    LeadResponse createLead(CreateLeadRequest request);
    LeadResponse updateLead(Long id, UpdateLeadRequest request);
    void deleteLead(Long id);
    LeadResponse getLead(Long id);
    PageResponse<LeadSummaryResponse> getAllLeads(Pageable pageable);
    
    // For search/filtering (could be expanded with LeadSearchRequest later)
    PageResponse<LeadSummaryResponse> searchLeads(String query, String status, String rating, String source, Boolean converted, Long assignedTo, Pageable pageable);
    
    LeadResponse assignLead(Long id, Long userId);
    LeadResponse updateStatus(Long id, UpdateLeadStatusRequest request);
    ConvertLeadResponse convertLead(Long id, ConvertLeadRequest request);
}


