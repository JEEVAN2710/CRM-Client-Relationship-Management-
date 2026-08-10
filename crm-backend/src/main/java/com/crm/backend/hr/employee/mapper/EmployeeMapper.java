package com.crm.backend.hr.employee.mapper;

import com.crm.backend.hr.employee.dto.CreateEmployeeRequest;
import com.crm.backend.hr.employee.dto.EmployeeResponse;
import com.crm.backend.hr.employee.dto.EmployeeSummaryResponse;
import com.crm.backend.hr.employee.dto.UpdateEmployeeRequest;
import com.crm.backend.hr.employee.entity.Employee;
import org.springframework.stereotype.Component;

@Component
public class EmployeeMapper {

    public EmployeeResponse toResponse(Employee employee, String reportingManagerName, String role) {
        if (employee == null) return null;
        
        EmployeeResponse response = new EmployeeResponse();
        response.setId(employee.getId());
        response.setEmployeeCode(employee.getEmployeeCode());
        response.setUserId(employee.getUserId());
        response.setFirstName(employee.getFirstName());
        response.setLastName(employee.getLastName());
        response.setFullName(employee.getFirstName() + " " + employee.getLastName());
        response.setEmail(employee.getEmail());
        response.setPhone(employee.getPhone());
        response.setDepartment(employee.getDepartment());
        response.setDesignation(employee.getDesignation());
        response.setReportingManagerId(employee.getReportingManagerId());
        response.setReportingManagerName(reportingManagerName);
        response.setRole(role);
        response.setEmploymentType(employee.getEmploymentType());
        response.setJoiningDate(employee.getJoiningDate());
        response.setEmploymentStatus(employee.getEmploymentStatus());
        response.setDateOfBirth(employee.getDateOfBirth());
        response.setGender(employee.getGender());
        response.setBloodGroup(employee.getBloodGroup());
        response.setEmergencyContactName(employee.getEmergencyContactName());
        response.setEmergencyContactPhone(employee.getEmergencyContactPhone());
        response.setAddress(employee.getAddress());
        response.setCity(employee.getCity());
        response.setState(employee.getState());
        response.setCountry(employee.getCountry());
        response.setPostalCode(employee.getPostalCode());
        response.setProfilePhoto(employee.getProfilePhoto());
        response.setCreatedAt(employee.getCreatedAt());
        response.setUpdatedAt(employee.getUpdatedAt());
        response.setCreatedBy(employee.getCreatedBy());
        return response;
    }

    public EmployeeSummaryResponse toSummaryResponse(Employee employee, String reportingManagerName, String role) {
        if (employee == null) return null;
        
        EmployeeSummaryResponse response = new EmployeeSummaryResponse();
        response.setId(employee.getId());
        response.setEmployeeCode(employee.getEmployeeCode());
        response.setFullName(employee.getFirstName() + " " + employee.getLastName());
        response.setFirstName(employee.getFirstName());
        response.setLastName(employee.getLastName());
        response.setEmail(employee.getEmail());
        response.setDepartment(employee.getDepartment());
        response.setDesignation(employee.getDesignation());
        response.setReportingManagerName(reportingManagerName);
        response.setRole(role);
        response.setEmploymentType(employee.getEmploymentType());
        response.setEmploymentStatus(employee.getEmploymentStatus());
        response.setJoiningDate(employee.getJoiningDate());
        response.setProfilePhoto(employee.getProfilePhoto());
        response.setCreatedAt(employee.getCreatedAt());
        return response;
    }

    public Employee toEntity(CreateEmployeeRequest request) {
        if (request == null) return null;
        
        Employee employee = new Employee();
        employee.setUserId(request.getUserId());
        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setEmail(request.getEmail());
        employee.setPhone(request.getPhone());
        employee.setDepartment(request.getDepartment());
        employee.setDesignation(request.getDesignation());
        employee.setReportingManagerId(request.getReportingManagerId());
        employee.setEmploymentType(request.getEmploymentType());
        employee.setJoiningDate(request.getJoiningDate());
        employee.setEmploymentStatus(request.getEmploymentStatus());
        employee.setDateOfBirth(request.getDateOfBirth());
        employee.setGender(request.getGender());
        employee.setBloodGroup(request.getBloodGroup());
        employee.setEmergencyContactName(request.getEmergencyContactName());
        employee.setEmergencyContactPhone(request.getEmergencyContactPhone());
        employee.setAddress(request.getAddress());
        employee.setCity(request.getCity());
        employee.setState(request.getState());
        employee.setCountry(request.getCountry());
        employee.setPostalCode(request.getPostalCode());
        employee.setProfilePhoto(request.getProfilePhoto());
        return employee;
    }

    public void updateEntity(Employee employee, UpdateEmployeeRequest request) {
        if (employee == null || request == null) return;
        
        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setEmail(request.getEmail());
        employee.setPhone(request.getPhone());
        employee.setDepartment(request.getDepartment());
        employee.setDesignation(request.getDesignation());
        employee.setReportingManagerId(request.getReportingManagerId());
        employee.setEmploymentType(request.getEmploymentType());
        employee.setJoiningDate(request.getJoiningDate());
        employee.setEmploymentStatus(request.getEmploymentStatus());
        employee.setDateOfBirth(request.getDateOfBirth());
        employee.setGender(request.getGender());
        employee.setBloodGroup(request.getBloodGroup());
        employee.setEmergencyContactName(request.getEmergencyContactName());
        employee.setEmergencyContactPhone(request.getEmergencyContactPhone());
        employee.setAddress(request.getAddress());
        employee.setCity(request.getCity());
        employee.setState(request.getState());
        employee.setCountry(request.getCountry());
        employee.setPostalCode(request.getPostalCode());
        employee.setProfilePhoto(request.getProfilePhoto());
    }
}
