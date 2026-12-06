<?php

require_once __DIR__ . "/../services/TranslatorClient.php";

class TranslationController
{
    private $client;

    public function __construct()
    {
        $this->client = new TranslatorClient();
    }

    /*
    |--------------------------------------------------------------------------
    | AUTHENTICATION
    |--------------------------------------------------------------------------
    */

    public function authenticate()
    {
        $username = trim($_POST["username"] ?? "");
        $password = $_POST["password"] ?? "";

        if ($username === "" || $password === "") {
            return [
                "success" => false,
                "error" => "Please enter username and password."
            ];
        }

        return $this->client->authenticate($username, $password);
    }

    /*
    |--------------------------------------------------------------------------
    | TRANSLATION
    |--------------------------------------------------------------------------
    */

    public function translate()
    {
        $text = trim($_POST["text"] ?? "");

        $sourceLanguage = $_POST["sourceLanguage"] ?? "English";

        $username = trim($_POST["username"] ?? "");

        $password = $_POST["password"] ?? "";

        if ($text === "") {
            return [
                "success" => false,
                "error" => "Please enter a text to translate."
            ];
        }

        if ($username === "" || $password === "") {
            return [
                "success" => false,
                "error" => "Please authenticate first."
            ];
        }

        if (!in_array($sourceLanguage, ["English", "French"], true)) {
            return [
                "success" => false,
                "error" => "Invalid source language."
            ];
        }

        return $this->client->translate(
            $text,
            $sourceLanguage,
            $username,
            $password
        );
    }
}
