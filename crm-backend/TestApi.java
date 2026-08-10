import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;

public class TestApi {
    public static void main(String[] args) throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        String loginBody = "{\"email\":\"hr.manager@crm.com\",\"password\":\"password\"}";
        HttpRequest loginReq = HttpRequest.newBuilder()
            .uri(new URI("http://localhost:8080/api/auth/login"))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(loginBody))
            .build();
        HttpResponse<String> loginRes = client.send(loginReq, HttpResponse.BodyHandlers.ofString());
        String token = loginRes.body().split("\"token\":\"")[1].split("\"")[0];
        
        String applyBody = "{\"leaveType\":\"SICK\", \"startDate\":\"2026-08-10\", \"endDate\":\"2026-08-11\", \"halfDay\":false, \"reason\":\"Fever\"}";
        HttpRequest applyReq = HttpRequest.newBuilder()
            .uri(new URI("http://localhost:8080/api/hr/leave/apply"))
            .header("Content-Type", "application/json")
            .header("Authorization", "Bearer " + token)
            .POST(HttpRequest.BodyPublishers.ofString(applyBody))
            .build();
            
        HttpResponse<String> applyRes = client.send(applyReq, HttpResponse.BodyHandlers.ofString());
        Files.writeString(Path.of("error_response.json"), applyRes.body());
    }
}
