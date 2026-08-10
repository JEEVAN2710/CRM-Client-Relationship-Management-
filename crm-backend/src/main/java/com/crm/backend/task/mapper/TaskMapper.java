package com.crm.backend.task.mapper;

import com.crm.backend.task.dto.TaskHistoryResponse;
import com.crm.backend.task.dto.TaskResponse;
import com.crm.backend.task.dto.TaskSummaryResponse;
import com.crm.backend.task.entity.Task;
import com.crm.backend.task.entity.TaskAssignmentHistory;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Mapper component converting {@link Task} and {@link TaskAssignmentHistory} entities to DTOs.
 */
@Component
public class TaskMapper {

    /**
     * Maps a {@link Task} entity to a full {@link TaskResponse} DTO.
     */
    public TaskResponse toResponse(Task task) {
        if (task == null) {
            return null;
        }
        return TaskResponse.builder()
                .id(task.getId())
                .taskCode(task.getTaskCode())
                .title(task.getTitle())
                .description(task.getDescription())
                .taskType(task.getTaskType())
                .priority(task.getPriority())
                .status(task.getStatus())
                .startDate(task.getStartDate())
                .dueDate(task.getDueDate())
                .completedDate(task.getCompletedDate())
                .estimatedHours(task.getEstimatedHours())
                .actualHours(task.getActualHours())
                .remarks(task.getRemarks())
                .completionFeedback(task.getCompletionFeedback())
                .customerId(task.getCustomer() != null ? task.getCustomer().getId() : null)
                .customerCode(task.getCustomer() != null ? task.getCustomer().getCustomerCode() : null)
                .companyName(task.getCustomer() != null ? task.getCustomer().getCompanyName() : null)
                .assignedToId(task.getAssignedTo() != null ? task.getAssignedTo().getId() : null)
                .assignedToName(task.getAssignedTo() != null
                        ? task.getAssignedTo().getFirstName() + " " + task.getAssignedTo().getLastName()
                        : null)
                .assignedToEmail(task.getAssignedTo() != null ? task.getAssignedTo().getEmail() : null)
                .deleted(task.isDeleted())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .createdBy(task.getCreatedBy())
                .updatedBy(task.getUpdatedBy())
                .build();
    }

    /**
     * Maps a {@link Task} entity to a lightweight {@link TaskSummaryResponse} DTO.
     */
    public TaskSummaryResponse toSummaryResponse(Task task) {
        if (task == null) {
            return null;
        }
        Long custId = null;
        String compName = null;
        try {
            if (task.getCustomer() != null) {
                custId = task.getCustomer().getId();
                compName = task.getCustomer().getCompanyName();
            }
        } catch (Exception ignored) {}

        Long assigneeId = null;
        String assigneeName = null;
        try {
            if (task.getAssignedTo() != null) {
                assigneeId = task.getAssignedTo().getId();
                String fn = task.getAssignedTo().getFirstName() != null ? task.getAssignedTo().getFirstName() : "";
                String ln = task.getAssignedTo().getLastName() != null ? task.getAssignedTo().getLastName() : "";
                assigneeName = (fn + " " + ln).trim();
            }
        } catch (Exception ignored) {}

        return TaskSummaryResponse.builder()
                .id(task.getId())
                .taskCode(task.getTaskCode())
                .title(task.getTitle())
                .description(task.getDescription())
                .taskType(task.getTaskType())
                .priority(task.getPriority())
                .status(task.getStatus())
                .startDate(task.getStartDate())
                .dueDate(task.getDueDate())
                .estimatedHours(task.getEstimatedHours())
                .actualHours(task.getActualHours())
                .remarks(task.getRemarks())
                .customerId(custId)
                .companyName(compName)
                .assignedToId(assigneeId)
                .assignedToName(assigneeName)
                .createdAt(task.getCreatedAt())
                .build();
    }

    /**
     * Maps a list of {@link Task} entities to a list of {@link TaskSummaryResponse} DTOs.
     */
    public List<TaskSummaryResponse> toSummaryResponseList(List<Task> tasks) {
        return tasks.stream()
                .map(this::toSummaryResponse)
                .collect(Collectors.toList());
    }

    /**
     * Maps a {@link TaskAssignmentHistory} entity to a {@link TaskHistoryResponse} DTO.
     */
    public TaskHistoryResponse toHistoryResponse(TaskAssignmentHistory history) {
        if (history == null) {
            return null;
        }
        return TaskHistoryResponse.builder()
                .id(history.getId())
                .taskId(history.getTask() != null ? history.getTask().getId() : null)
                .taskCode(history.getTask() != null ? history.getTask().getTaskCode() : null)
                .assignedById(history.getAssignedBy() != null ? history.getAssignedBy().getId() : null)
                .assignedByName(history.getAssignedBy() != null
                        ? history.getAssignedBy().getFirstName() + " " + history.getAssignedBy().getLastName()
                        : null)
                .assignedToId(history.getAssignedTo() != null ? history.getAssignedTo().getId() : null)
                .assignedToName(history.getAssignedTo() != null
                        ? history.getAssignedTo().getFirstName() + " " + history.getAssignedTo().getLastName()
                        : null)
                .previousAssigneeId(history.getPreviousAssignee() != null ? history.getPreviousAssignee().getId() : null)
                .previousAssigneeName(history.getPreviousAssignee() != null
                        ? history.getPreviousAssignee().getFirstName() + " " + history.getPreviousAssignee().getLastName()
                        : null)
                .assignmentReason(history.getAssignmentReason())
                .assignedAt(history.getAssignedAt())
                .build();
    }

    /**
     * Maps a list of {@link TaskAssignmentHistory} entities to a list of {@link TaskHistoryResponse} DTOs.
     */
    public List<TaskHistoryResponse> toHistoryResponseList(List<TaskAssignmentHistory> historyList) {
        return historyList.stream()
                .map(this::toHistoryResponse)
                .collect(Collectors.toList());
    }
}


