import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class ApiTest2 {
    public static void main(String[] args) throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        
        String loginBody = "{\"email\":\"admin@crm.com\",\"password\":\"password\"}";
        HttpRequest loginReq = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/auth/login"))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(loginBody))
            .build();
            
        HttpResponse<String> loginRes = client.send(loginReq, HttpResponse.BodyHandlers.ofString());
        String token = loginRes.body().split("\"token\":\"")[1].split("\"")[0];
        
        // Full payload resembling the UI submission
        String projectBody = "{\"projectName\":\"Full Test\",\"clientName\":\"Client\",\"priority\":\"MEDIUM\",\"projectType\":\"INTERNAL\",\"status\":\"PLANNING\",\"budget\":50000,\"startDate\":\"2026-08-10\",\"endDate\":\"2026-10-10\",\"department\":\"Engineering\",\"projectManagerId\":15}";
        
        HttpRequest projectReq = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/projects"))
            .header("Content-Type", "application/json")
            .header("Authorization", "Bearer " + token)
            .POST(HttpRequest.BodyPublishers.ofString(projectBody))
            .build();
            
        HttpResponse<String> projectRes = client.send(projectReq, HttpResponse.BodyHandlers.ofString());
        System.out.println("Project status: " + projectRes.statusCode());
        System.out.println("Project response: " + projectRes.body());
    }
}
