package com.crm.backend;

import com.crm.backend.meeting.controller.MeetingController;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class MeetingTest {
    
    @Autowired
    private MeetingController meetingController;

    @Test
    void testGetAllMeetings() {
        try {
            System.out.println("TEST START");
            meetingController.getAllMeetings();
            System.out.println("TEST SUCCESS");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
