package org.example.translator_darija.Config;

public class AppConfig {

    public static final String GEMINI_API_KEY =
            System.getenv("GEMINI_API_KEY");

    public static final String GEMINI_MODEL =
            "gemini-3.5-flash-lite";

    public static final String GEMINI_API_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/";

    public static final int MAX_RETRIES = 3;

    public static final int TIMEOUT_SECONDS = 60;

    public static final int RETRY_DELAY_MS = 2000;
}