package org.example.translator_darija.json;

import jakarta.json.*;
import java.io.StringReader;

public class GeminiJsonParser {

    public static String extractTranslation(String responseBody) {

        JsonObject result = Json.createReader(
                new StringReader(responseBody)
        ).readObject();

        return result.getJsonArray("candidates")
                .getJsonObject(0)
                .getJsonObject("content")
                .getJsonArray("parts")
                .getJsonObject(0)
                .getString("text");
    }
}