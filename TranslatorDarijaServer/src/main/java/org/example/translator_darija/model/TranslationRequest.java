
package org.example.translator_darija.model;

public class TranslationRequest {

    private String text;
    private String sourceLanguage;
    private String targetLanguage;

    // Constructeur sans paramètres pour JSON-B
    public TranslationRequest() {
    }

    // Constructeur avec paramètres
    public TranslationRequest(
            String text,
            String sourceLanguage,
            String targetLanguage) {

        this.text = text;
        this.sourceLanguage = sourceLanguage;
        this.targetLanguage = targetLanguage;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public String getSourceLanguage() {
        return sourceLanguage;
    }

    public void setSourceLanguage(String sourceLanguage) {
        this.sourceLanguage = sourceLanguage;
    }

    public String getTargetLanguage() {
        return targetLanguage;
    }

    public void setTargetLanguage(String targetLanguage) {
        this.targetLanguage = targetLanguage;
    }
}
