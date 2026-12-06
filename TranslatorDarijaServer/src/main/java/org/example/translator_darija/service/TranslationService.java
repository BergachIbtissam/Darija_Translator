package org.example.translator_darija.service;

import org.example.translator_darija.model.TranslationRequest;
import org.example.translator_darija.util.LanguageUtils;

public class TranslationService {

    public String translate(TranslationRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "La demande de traduction est obligatoire."
            );
        }

        if (request.getText() == null || request.getText().isBlank()) {
            throw new IllegalArgumentException(
                    "Le texte à traduire est vide."
            );
        }

        String source = LanguageUtils.normalizeLanguage(
                request.getSourceLanguage()
        );

        String target = LanguageUtils.normalizeLanguage(
                request.getTargetLanguage()
        );

        GeminiService service = new GeminiService(request.getText());

        return service.translate(source, target);
    }
}