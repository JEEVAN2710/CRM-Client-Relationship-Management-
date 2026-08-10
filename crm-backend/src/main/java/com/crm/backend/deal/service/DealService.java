package com.crm.backend.deal.service;

import com.crm.backend.common.PageResponse;
import com.crm.backend.deal.dto.*;
import com.crm.backend.deal.entity.DealStage;
import com.crm.backend.deal.entity.DealStatus;

public interface DealService {

    PageResponse<DealSummaryResponse> getDeals(
            String query,
            DealStage stage,
            DealStatus status,
            Long assignedTo,
            Long customerId,
            int page,
            int size,
            String sortBy,
            String direction);

    DealResponse getDealById(Long id);

    DealResponse createDeal(CreateDealRequest request);

    DealResponse updateDeal(Long id, UpdateDealRequest request);

    void deleteDeal(Long id);

    DealResponse updateStage(Long id, UpdateDealStageRequest request);
}


