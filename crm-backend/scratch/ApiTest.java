import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class ApiTest {
    public static void main(String[] args) throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        
        String loginBody = "{\"email\":\"admin@crm.com\",\"password\":\"password\"}";
        HttpRequest loginReq = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/auth/login"))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(loginBody))
            .build();
            
        HttpResponse<String> loginRes = client.send(loginReq, HttpResponse.BodyHandlers.ofString());
        System.out.println("Login status: " + loginRes.statusCode());
        System.out.println("Login response: " + loginRes.body());
        
        String token = loginRes.body().split("\"token\":\"")[1].split("\"")[0];
        
        String projectBody = "{\"projectName\":\"Test\",\"clientName\":\"Test\",\"priority\":\"MEDIUM\",\"projectType\":\"INTERNAL\",\"status\":\"PLANNING\"}";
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
