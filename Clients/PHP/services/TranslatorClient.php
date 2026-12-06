<?php

require_once __DIR__ . "/../config/config.php";

class TranslatorClient
{
    /*
    |--------------------------------------------------------------------------
    | SEND REQUEST
    |--------------------------------------------------------------------------
    */

    private function sendRequest($data, $username, $password)
    {
        $ch = curl_init(API_URL);

        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,

            CURLOPT_HTTPHEADER => [
                "Content-Type: application/json; charset=UTF-8",
                "Accept: text/plain"
            ],

            CURLOPT_POSTFIELDS => json_encode(
                $data,
                JSON_UNESCAPED_UNICODE
            ),

            CURLOPT_HTTPAUTH => CURLAUTH_BASIC,
            CURLOPT_USERPWD => $username . ":" . $password,

            CURLOPT_TIMEOUT => 60
        ]);

        $response = curl_exec($ch);

        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);

        curl_close($ch);

        if ($response === false) {
            return [
                "success" => false,
                "error" => "Connection error: " . $curlError
            ];
        }

        if ($httpCode === 401 || $httpCode === 403) {
            return [
                "success" => false,
                "error" => "Authentication failed."
            ];
        }

        if ($httpCode < 200 || $httpCode >= 300) {
            return [
                "success" => false,
                "error" => "API error. HTTP Code: " . $httpCode,
                "response" => $response
            ];
        }

        return [
            "success" => true,
            "translation" => trim($response)
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | AUTHENTICATION
    |--------------------------------------------------------------------------
    */

    public function authenticate($username, $password)
    {
        $data = [
            "text" => "Hello",
            "sourceLanguage" => "English",
            "targetLanguage" => "Moroccan Darija (Arabic script)"
        ];

        $result = $this->sendRequest(
            $data,
            $username,
            $password
        );

        if (!$result["success"]) {
            return $result;
        }

        return [
            "success" => true,
            "message" => "Authentication successful!"
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | TRANSLATION
    |--------------------------------------------------------------------------
    */

    public function translate($text, $sourceLanguage, $username, $password)
    {
        $data = [
            "text" => $text,
            "sourceLanguage" => $sourceLanguage,
            "targetLanguage" => "Moroccan Darija (Arabic script)"
        ];

        return $this->sendRequest(
            $data,
            $username,
            $password
        );
    }
}
