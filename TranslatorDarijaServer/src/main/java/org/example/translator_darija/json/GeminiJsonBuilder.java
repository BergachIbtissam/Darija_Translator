package org.example.translator_darija.json;

import jakarta.json.*;

public class GeminiJsonBuilder {

    public static JsonObject build(String prompt) {

        return Json.createObjectBuilder()
                .add("contents",
                        Json.createArrayBuilder()
                                .add(Json.createObjectBuilder()
                                        .add("parts",
                                                Json.createArrayBuilder()
                                                        .add(Json.createObjectBuilder()
                                                                .add("text", prompt)
                                                        )
                                        )
                                )
                )
                .build();
    }
}