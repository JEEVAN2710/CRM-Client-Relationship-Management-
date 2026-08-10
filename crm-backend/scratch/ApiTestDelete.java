import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class ApiTestDelete {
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
        
        HttpRequest deleteReq = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/projects/1"))
            .header("Authorization", "Bearer " + token)
            .DELETE()
            .build();
            
        HttpResponse<String> deleteRes = client.send(deleteReq, HttpResponse.BodyHandlers.ofString());
        System.out.println("Delete status: " + deleteRes.statusCode());
        System.out.println("Delete response: " + deleteRes.body());
    }
}
