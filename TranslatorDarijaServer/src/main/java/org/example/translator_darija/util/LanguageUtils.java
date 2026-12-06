package org.example.translator_darija.util;

public class LanguageUtils {

    public static String normalizeLanguage(String language) {

        if (language == null || language.isBlank()) {
            throw new IllegalArgumentException(
                    "La langue ne doit pas être vide."
            );
        }

        return language.trim();
    }
}