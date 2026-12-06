
package org.example.translator_darija.http;

import org.example.translator_darija.Config.AppConfig;

import java.net.URI;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

public class GeminiHttpClient {

    public static HttpResponse<String> send(String jsonBody)
            throws Exception {

        String url = AppConfig.GEMINI_API_URL
                + AppConfig.GEMINI_MODEL
                + ":generateContent";

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(90))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", AppConfig.GEMINI_API_KEY)
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

        return HttpClientManager.getClient().send(
                request,
                HttpResponse.BodyHandlers.ofString()
        );
    }
}
