package org.example.translator_darija.service;

public class PromptTranslator {

    public static String createPrompt(
            String text,
            String srcLanguage,
            String targetLanguage) {

        return "Translate this text from "
                + srcLanguage
                + " to "
                + targetLanguage
                + ". Return only the translation: "
                + text;
    }
}