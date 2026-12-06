<?php

require_once __DIR__ . "/controllers/TranslationController.php";

$controller = new TranslationController();


if ($_SERVER["REQUEST_METHOD"] === "POST") {

    header("Content-Type: application/json; charset=UTF-8");

    $action = $_POST["action"] ?? "";

    if ($action === "authenticate") {

        $result = $controller->authenticate();

        echo json_encode($result, JSON_UNESCAPED_UNICODE);
        exit;
    }

    if ($action === "translate") {

        $result = $controller->translate();

        echo json_encode($result, JSON_UNESCAPED_UNICODE);
        exit;
    }

    echo json_encode([
        "success" => false,
        "error" => "Invalid action."
    ]);

    exit;
}

?>

<!DOCTYPE html>
<html lang="fr">

<head>

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Darija Translator</title>

    <link rel="icon" type="image/png"
          href="assets/icons/logotranslator128.png">

    <link rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css">

    <link rel="stylesheet" href="assets/css/style.css">

</head>

<body>

<div class="app">

    <!-- Header -->

    <header class="header">

        <div class="header-top">

            <div class="logo-container">

                <img src="assets/icons/logotranslator128.png"
                     alt="Darija Translator Logo">

                <div class="brand-info">

                    <h2>Darija Translator</h2>

                    <span class="description">
                        Translate from <strong>English</strong> or
                        <strong>French</strong>

                        <i class="fa-solid fa-arrow-right"></i>

                        الدارجة المغربية
                    </span>

                </div>

            </div>

            <button id="helpBtn" type="button" title="Help">
                <i class="fa-solid fa-circle-question"></i>
            </button>

        </div>

        <!-- Language selector -->

        <div class="language-selector">

            <div class="source-language">

                <label for="sourceLanguage">From</label>

                <div class="select-container">

                    <i class="fa-solid fa-language"></i>

                    <select id="sourceLanguage">

                        <option value="English">🇬🇧 English</option>

                        <option value="French">🇫🇷 French</option>

                    </select>

                    <i class="fa-solid fa-chevron-down arrow"></i>

                </div>

            </div>

            <i class="fa-solid fa-arrow-right exchange-arrow"></i>

            <div class="target-language">

                <span>To</span>

                <strong>🇲🇦 Darija</strong>

                <span class="arabic">الدارجة المغربية</span>

            </div>

        </div>

    </header>


    <!-- Source text -->

    <section class="source-section">

        <textarea
            id="sourceText"
            placeholder="Enter your text here..."
        ></textarea>

        <div class="source-actions">

            <button id="micBtn" type="button" title="Speak">
                <i class="fa-solid fa-microphone"></i>
            </button>

            <button id="clearBtn" type="button" title="Clear">
                <i class="fa-solid fa-xmark"></i>
            </button>

        </div>

        <p id="voiceStatus"></p>

    </section>


    <!-- Translate button -->

    <button id="translateBtn" type="button">

        <i class="fa-solid fa-language"></i>

        Translate to Darija

    </button>


    <!-- Translation result -->

    <section class="result-section">

        <div class="result-header">

            <span>Moroccan Darija</span>

            <button id="favoriteBtn"
                    type="button"
                    title="Add to favorites">

                <i class="fa-regular fa-star"></i>

            </button>

        </div>

        <div id="result" dir="rtl">
            Your translation will appear here
        </div>

        <p id="translationError" class="error"></p>

        <div class="result-actions">

            <button id="copyBtn" type="button" title="Copy">
                <i class="fa-regular fa-copy"></i>
            </button>

            <button id="shareBtn" type="button" title="Share">
                <i class="fa-solid fa-share-nodes"></i>
            </button>

            <button id="speakBtn" type="button" title="Read aloud">
                <i class="fa-solid fa-volume-high"></i>
            </button>

        </div>

    </section>


    <!-- Authentication at the end -->

    <section class="auth-section">

        <h3>
            <i class="fa-solid fa-lock"></i>
            Authentication
        </h3>

        <input
            type="text"
            id="username"
            placeholder="Enter username"
            autocomplete="username"
        >

        <input
            type="password"
            id="password"
            placeholder="Enter password"
            autocomplete="current-password"
        >

        <button id="loginBtn" type="button">

            <i class="fa-solid fa-right-to-bracket"></i>

            Authenticate

        </button>

        <p id="authStatus">
            Enter your API credentials before translating.
        </p>

    </section>

</div>

<script src="assets/js/script.js"></script>

</body>
</html>
