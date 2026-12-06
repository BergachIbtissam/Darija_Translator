package org.example.translator_darija.service;

import org.example.translator_darija.Config.AppConfig;
import org.example.translator_darija.http.GeminiHttpClient;
import org.example.translator_darija.json.GeminiJsonBuilder;
import org.example.translator_darija.json.GeminiJsonParser;

import java.net.http.HttpResponse;

public class GeminiService {

    private final String text;

    public GeminiService(String text) {
        this.text = text;
    }

    public String translate(String srcLanguage, String targetLanguage) {

        try {

            // Vérifier la clé API
            if (AppConfig.GEMINI_API_KEY == null
                    || AppConfig.GEMINI_API_KEY.isBlank()) {

                throw new RuntimeException(
                        "GEMINI_API_KEY est introuvable."
                );
            }

            // Construire le prompt
            String prompt = PromptTranslator.createPrompt(
                    text,
                    srcLanguage,
                    targetLanguage
            );

            // Construire le JSON
            String body = GeminiJsonBuilder.build(prompt).toString();

            // Trois tentatives maximum
            for (int i = 1; i <= AppConfig.MAX_RETRIES; i++) {

                HttpResponse<String> response =
                        GeminiHttpClient.send(body);

                int status = response.statusCode();

                if (status == 200) {

                    return GeminiJsonParser.extractTranslation(
                            response.body()
                    );
                }

                // Réessayer uniquement pour les erreurs temporaires
                if (status == 503 || status == 500 || status == 429) {

                    if (i == AppConfig.MAX_RETRIES) {

                        throw new RuntimeException(
                                "Gemini indisponible après 3 tentatives : "
                                        + response.body()
                        );
                    }

                    Thread.sleep(AppConfig.RETRY_DELAY_MS * i);
                    continue;
                }

                throw new RuntimeException(
                        "Erreur Gemini HTTP " + status + " : "
                                + response.body()
                );
            }

            throw new RuntimeException("Traduction impossible.");

        } catch (Exception e) {

            throw new RuntimeException(
                    "Erreur de traduction : " + e.getMessage(), e
            );
        }
    }
}