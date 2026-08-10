package com.crm.backend.project;

import com.crm.backend.project.service.ProjectService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.test.context.support.WithMockUser;

@SpringBootTest
public class ProjectTest {

    @Autowired
    private ProjectService projectService;

    @Test
    @WithMockUser(username = "tester.pm@crm.com", roles = {"PROJECT_MANAGER"})
    public void testSearchProjects() {
        try {
            projectService.searchProjects(null, null, null, null, null, null, PageRequest.of(0, 10));
        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }
}
