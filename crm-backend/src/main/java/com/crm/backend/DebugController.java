package com.crm.backend;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import com.crm.backend.meeting.repository.MeetingRepository;

@RestController("authDebugController")
public class DebugController {
    @Autowired private MeetingRepository meetingRepository;

    @GetMapping("/api/auth/debug")
    public String debug() {
        try {
            meetingRepository.findAll();
            return "SUCCESS";
        } catch (Throwable e) {
            StringBuilder sb = new StringBuilder();
            sb.append(e.getClass().getName()).append(": ").append(e.getMessage()).append("\n");
            for (StackTraceElement element : e.getStackTrace()) {
                sb.append(element.toString()).append("\n");
            }
            Throwable cause = e.getCause();
            while (cause != null) {
                sb.append("CAUSED BY: ").append(cause.getClass().getName()).append(": ").append(cause.getMessage()).append("\n");
                for (StackTraceElement element : cause.getStackTrace()) {
                    sb.append(element.toString()).append("\n");
                }
                cause = cause.getCause();
            }
            return sb.toString();
        }
    }
}
