package com.crm.backend.hr.workqueue.service;

import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.hr.workqueue.dto.HrWorkItemRequest;
import com.crm.backend.hr.workqueue.dto.HrWorkItemResponse;
import com.crm.backend.hr.workqueue.entity.HrWorkItem;
import com.crm.backend.hr.workqueue.repository.HrWorkItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class HrWorkItemService {
    private final HrWorkItemRepository repository;
    private final UserRepository userRepository;

    @Transactional
    public HrWorkItemResponse createItem(HrWorkItemRequest request) {
        log.info("Creating HR Work Item: {}", request.getTitle());
        HrWorkItem item = new HrWorkItem();
        updateEntityFromRequest(item, request);
        return mapToResponse(repository.save(item));
    }

    @Transactional
    public HrWorkItemResponse updateItem(Long id, HrWorkItemRequest request) {
        log.info("Updating HR Work Item ID: {}", id);
        HrWorkItem item = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("HrWorkItem", "id", id));
        updateEntityFromRequest(item, request);
        return mapToResponse(repository.save(item));
    }

    @Transactional(readOnly = true)
    public HrWorkItemResponse getItem(Long id) {
        return mapToResponse(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("HrWorkItem", "id", id)));
    }

    @Transactional(readOnly = true)
    public List<HrWorkItemResponse> getAllItems() {
        return repository.findAll().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<HrWorkItemResponse> getItemsByAssignee(Long assigneeId) {
        return repository.findByAssignedToIdOrderByCreatedAtDesc(assigneeId).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public void deleteItem(Long id) {
        repository.deleteById(id);
    }

    private void updateEntityFromRequest(HrWorkItem item, HrWorkItemRequest request) {
        item.setTitle(request.getTitle());
        item.setType(request.getType());
        item.setStatus(request.getStatus());
        item.setPriority(request.getPriority());
        item.setDescription(request.getDescription());
        
        if (request.getAssignedToId() != null) {
            User user = userRepository.findById(request.getAssignedToId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssignedToId()));
            item.setAssignedTo(user);
        } else {
            item.setAssignedTo(null);
        }
    }

    private HrWorkItemResponse mapToResponse(HrWorkItem item) {
        return HrWorkItemResponse.builder()
                .id(item.getId())
                .title(item.getTitle())
                .type(item.getType())
                .status(item.getStatus())
                .priority(item.getPriority())
                .description(item.getDescription())
                .assignedToId(item.getAssignedTo() != null ? item.getAssignedTo().getId() : null)
                .assignedToName(item.getAssignedTo() != null ? item.getAssignedTo().getFirstName() + " " + item.getAssignedTo().getLastName() : null)
                .createdAt(item.getCreatedAt())
                .updatedAt(item.getUpdatedAt())
                .build();
    }
}
