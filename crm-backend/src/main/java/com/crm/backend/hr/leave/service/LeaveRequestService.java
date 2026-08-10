package com.crm.backend.hr.leave.service;

import com.crm.backend.activity.dto.RecordActivityRequest;
import com.crm.backend.activity.entity.ActivityType;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.activity.entity.Severity;
import com.crm.backend.activity.service.ActivityService;
import com.crm.backend.hr.employee.entity.Employee;
import com.crm.backend.hr.employee.enums.EmploymentStatus;
import com.crm.backend.hr.employee.enums.EmploymentType;
import com.crm.backend.hr.employee.repository.EmployeeRepository;
import com.crm.backend.hr.leave.dto.LeaveApprovalDto;
import com.crm.backend.hr.leave.dto.LeaveRequestDto;
import com.crm.backend.hr.leave.entity.LeaveApprovalHistory;
import com.crm.backend.hr.leave.entity.LeaveBalance;
import com.crm.backend.hr.leave.entity.LeaveRequest;
import com.crm.backend.hr.leave.enums.LeaveStatus;
import com.crm.backend.hr.leave.enums.LeaveType;
import com.crm.backend.hr.leave.repository.LeaveApprovalHistoryRepository;
import com.crm.backend.hr.leave.repository.LeaveBalanceRepository;
import com.crm.backend.hr.leave.repository.LeaveRequestRepository;
import com.crm.backend.meeting.dto.MeetingRequestDto;
import com.crm.backend.meeting.entity.MeetingStatus;
import com.crm.backend.meeting.entity.MeetingType;
import com.crm.backend.meeting.service.MeetingService;
import com.crm.backend.notification.dto.NotificationCreateDto;
import com.crm.backend.notification.enums.NotificationType;
import com.crm.backend.notification.enums.NotificationPriority;
import com.crm.backend.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Set;

import com.crm.backend.common.websocket.RealtimeEventPublisher;

@Slf4j
@Service
@RequiredArgsConstructor
public class LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final LeaveApprovalHistoryRepository leaveApprovalHistoryRepository;
    private final EmployeeRepository employeeRepository;
    private final ActivityService activityService;
    private final NotificationService notificationService;
    private final MeetingService meetingService;
    private final RealtimeEventPublisher realtimeEventPublisher;

    @Transactional
    public LeaveRequest applyForLeave(Long employeeId, LeaveRequestDto requestDto) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        if (requestDto.getStartDate().isAfter(requestDto.getEndDate())) {
            throw new IllegalArgumentException("Start date must be before or equal to end date");
        }

        BigDecimal totalDays = new BigDecimal(ChronoUnit.DAYS.between(requestDto.getStartDate(), requestDto.getEndDate()) + 1);
        if (requestDto.getLeaveType() == LeaveType.HALF_DAY) {
            totalDays = new BigDecimal("0.5");
        }

        if (requestDto.getLeaveType() == LeaveType.PAID_LEAVE || requestDto.getLeaveType() == LeaveType.HALF_DAY) {
            if (employee.getEmploymentType() == EmploymentType.INTERN || employee.getEmploymentStatus() == EmploymentStatus.PROBATION) {
                throw new IllegalArgumentException("Interns and probation employees cannot request paid leave");
            }
            int year = requestDto.getStartDate().getYear();
            LeaveBalance balance = leaveBalanceRepository.findByEmployeeIdAndYear(employeeId, year)
                    .orElseGet(() -> {
                        LeaveBalance newBalance = new LeaveBalance();
                        newBalance.setEmployee(employee);
                        newBalance.setYear(year);
                        newBalance.setPaidLeaveBalance(BigDecimal.ZERO);
                        newBalance.setUnpaidLeaveTaken(BigDecimal.ZERO);
                        return leaveBalanceRepository.save(newBalance);
                    });

            if (balance.getPaidLeaveBalance().compareTo(totalDays) < 0) {
                throw new IllegalArgumentException("Insufficient paid leave balance");
            }
        }

        LeaveRequest leaveRequest = new LeaveRequest();
        leaveRequest.setEmployee(employee);
        leaveRequest.setLeaveType(requestDto.getLeaveType());
        leaveRequest.setStartDate(requestDto.getStartDate());
        leaveRequest.setEndDate(requestDto.getEndDate());
        leaveRequest.setTotalDays(totalDays);
        leaveRequest.setReason(requestDto.getReason());
        leaveRequest.setStatus(LeaveStatus.PENDING_MANAGER);

        if (employee.getReportingManagerId() != null) {
            Employee manager = employeeRepository.findById(employee.getReportingManagerId()).orElse(null);
            leaveRequest.setManager(manager);
        }

        LeaveRequest savedRequest = leaveRequestRepository.save(leaveRequest);

        recordActivity(savedRequest, ActivityType.LEAVE_REQUESTED, "Leave Applied", "Employee applied for leave");
        sendNotification(savedRequest, NotificationType.LEAVE_REQUESTED, "Leave Application", "You have applied for leave");
        if (leaveRequest.getManager() != null) {
            sendNotificationToManager(savedRequest, NotificationType.LEAVE_REQUESTED, "Leave Application", "Employee applied for leave");
        }

        realtimeEventPublisher.publishEvent("/topic/hr-leave", "LEAVE_APPLIED", savedRequest);
        return savedRequest;
    }

    @Transactional
    public LeaveRequest managerApprove(Long requestId, Long managerId, LeaveApprovalDto approvalDto) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (leaveRequest.getStatus() != LeaveStatus.PENDING_MANAGER) {
            throw new IllegalArgumentException("Request is not pending manager approval");
        }

        Employee manager = employeeRepository.findById(managerId)
                .orElseThrow(() -> new RuntimeException("Manager not found"));

        LeaveApprovalHistory history = new LeaveApprovalHistory();
        history.setLeaveRequest(leaveRequest);
        history.setApprover(manager);
        history.setComments(approvalDto.getComments());

        if (approvalDto.isApproved()) {
            leaveRequest.setStatus(LeaveStatus.PENDING_HR);
            history.setStatus(LeaveStatus.PENDING_HR);
        } else {
            leaveRequest.setStatus(LeaveStatus.REJECTED);
            history.setStatus(LeaveStatus.REJECTED);
            sendNotification(leaveRequest, NotificationType.LEAVE_REJECTED, "Leave Rejected", "Your manager rejected the leave");
            recordActivity(leaveRequest, ActivityType.LEAVE_REJECTED, "Leave Rejected", "Manager rejected the leave");
        }
        leaveApprovalHistoryRepository.save(history);
        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);
        realtimeEventPublisher.publishEvent("/topic/hr-leave", "LEAVE_MANAGER_APPROVED", saved);
        return saved;
    }

    public List<LeaveRequest> getRequestsForEmployee(Long employeeId) {
        return leaveRequestRepository.findByEmployeeIdActive(employeeId);
    }

    public List<LeaveRequest> getRequestsForManager(Long managerId) {
        return leaveRequestRepository.findByManagerIdActive(managerId);
    }

    public List<LeaveRequest> getAllRequests() {
        return leaveRequestRepository.findAllActive();
    }

    @Transactional
    public LeaveRequest hrApprove(Long requestId, Long hrId, LeaveApprovalDto approvalDto) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (leaveRequest.getStatus() != LeaveStatus.PENDING_HR) {
            throw new IllegalArgumentException("Request is not pending HR approval");
        }

        Employee hr = employeeRepository.findById(hrId)
                .orElseThrow(() -> new RuntimeException("HR not found"));

        LeaveApprovalHistory history = new LeaveApprovalHistory();
        history.setLeaveRequest(leaveRequest);
        history.setApprover(hr);
        history.setComments(approvalDto.getComments());

        if (approvalDto.isApproved()) {
            leaveRequest.setStatus(LeaveStatus.APPROVED);
            leaveRequest.setHr(hr);
            history.setStatus(LeaveStatus.APPROVED);
            int year = leaveRequest.getStartDate().getYear();
            LeaveBalance balance = leaveBalanceRepository.findByEmployeeIdAndYear(leaveRequest.getEmployee().getId(), year).orElse(null);
            if (balance != null) {
                if (leaveRequest.getLeaveType() == LeaveType.UNPAID_LEAVE) {
                    balance.setUnpaidLeaveTaken(balance.getUnpaidLeaveTaken().add(leaveRequest.getTotalDays()));
                } else if (leaveRequest.getLeaveType() != LeaveType.WORK_FROM_HOME) {
                    balance.setPaidLeaveBalance(balance.getPaidLeaveBalance().subtract(leaveRequest.getTotalDays()));
                }
                leaveBalanceRepository.save(balance);
            }
            MeetingRequestDto meeting = new MeetingRequestDto();
            meeting.setTitle(leaveRequest.getEmployee().getFirstName() + " - On Leave");
            meeting.setStartTime(leaveRequest.getStartDate().atStartOfDay());
            meeting.setEndTime(leaveRequest.getEndDate().atTime(23, 59, 59));
            meeting.setMeetingType(MeetingType.LEAVE);
            meeting.setStatus(MeetingStatus.SCHEDULED);
            meeting.setParticipantIds(Set.of(leaveRequest.getEmployee().getUserId()));
            meetingService.createMeeting(meeting);
            sendNotification(leaveRequest, NotificationType.LEAVE_APPROVED, "Leave Approved", "Your leave has been approved");
            recordActivity(leaveRequest, ActivityType.LEAVE_APPROVED, "Leave Approved", "HR approved the leave");
        } else {
            leaveRequest.setStatus(LeaveStatus.REJECTED);
            leaveRequest.setHr(hr);
            history.setStatus(LeaveStatus.REJECTED);
            sendNotification(leaveRequest, NotificationType.LEAVE_REJECTED, "Leave Rejected", "HR rejected the leave");
            recordActivity(leaveRequest, ActivityType.LEAVE_REJECTED, "Leave Rejected", "HR rejected the leave");
        }
        leaveApprovalHistoryRepository.save(history);
        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);
        realtimeEventPublisher.publishEvent("/topic/hr-leave", "LEAVE_HR_APPROVED", saved);
        return saved;
    }

    public void fixStrandedLeaves() {
        List<LeaveRequest> stranded = leaveRequestRepository.findAll().stream()
            .filter(r -> r.getManager() == null && r.getStatus() == LeaveStatus.PENDING_MANAGER)
            .toList();
        for (LeaveRequest req : stranded) {
            Employee emp = req.getEmployee();
            if (emp != null && emp.getReportingManagerId() != null) {
                Employee mgr = employeeRepository.findById(emp.getReportingManagerId()).orElse(null);
                if (mgr != null) {
                    req.setManager(mgr);
                    leaveRequestRepository.save(req);
                }
            }
        }
    }

    @Transactional
    public void deleteLeaveRequest(Long requestId, Long employeeId) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (!leaveRequest.getEmployee().getId().equals(employeeId)) {
            throw new RuntimeException("Not authorized to delete this leave request");
        }
        
        if (leaveRequest.getStatus() == LeaveStatus.APPROVED) {
            throw new RuntimeException("Cannot delete an already approved leave request. Please ask HR to cancel it.");
        }

        leaveRequest.setStatus(LeaveStatus.CANCELLED);
        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);
        realtimeEventPublisher.publishEvent("/topic/hr-leave", "LEAVE_DELETED", saved);
    }

    private void recordActivity(LeaveRequest request, ActivityType activityType, String title, String description) {
        RecordActivityRequest actReq = new RecordActivityRequest();
        actReq.setEntityType(EntityType.LEAVE_REQUEST);
        actReq.setEntityId(request.getId());
        actReq.setEntityName("Leave Request " + request.getId());
        actReq.setActivityType(activityType);
        actReq.setTitle(title);
        actReq.setDescription(description);
        actReq.setSeverity(Severity.INFO);
        activityService.recordActivity(actReq);
    }

    private void sendNotification(LeaveRequest request, NotificationType type, String title, String msg) {
        NotificationCreateDto notif = new NotificationCreateDto();
        notif.setUserId(request.getEmployee().getUserId());
        notif.setTitle(title);
        notif.setMessage(msg);
        notif.setType(type);
        notif.setReferenceType("LEAVE_REQUEST");
        notif.setReferenceId(request.getId());
        notif.setPriority(NotificationPriority.MEDIUM);
        notificationService.createNotification(notif);
    }

    private void sendNotificationToManager(LeaveRequest request, NotificationType type, String title, String msg) {
        if (request.getManager() == null || request.getManager().getUserId() == null) return;
        NotificationCreateDto notif = new NotificationCreateDto();
        notif.setUserId(request.getManager().getUserId());
        notif.setTitle(title);
        notif.setMessage(msg);
        notif.setType(type);
        notif.setReferenceType("LEAVE_REQUEST");
        notif.setReferenceId(request.getId());
        notif.setPriority(NotificationPriority.MEDIUM);
        notificationService.createNotification(notif);
    }
}
