
package org.example.translator_darija.http;

import java.net.http.HttpClient;
import java.time.Duration;

public class HttpClientManager {

    private static final HttpClient CLIENT =
            HttpClient.newBuilder()
                    .version(HttpClient.Version.HTTP_1_1)
                    .connectTimeout(Duration.ofSeconds(30))
                    .followRedirects(HttpClient.Redirect.NORMAL)
                    .build();

    public static HttpClient getClient() {
        return CLIENT;
    }
}
