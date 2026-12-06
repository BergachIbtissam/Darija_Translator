
import requests
from config import API_URL


class TranslatorClient:

    def send_request(self, data, username, password):
        try:
            response = requests.post(
                API_URL,
                json=data,
                auth=(username, password),
                headers={
                    "Content-Type": "application/json; charset=UTF-8",
                    "Accept": "text/plain"
                },
                timeout=60
            )

            if response.status_code in (401, 403):
                return {
                    "success": False,
                    "error": "Authentication failed. Check your username and password."
                }

            if not 200 <= response.status_code < 300:
                return {
                    "success": False,
                    "error": f"API error. HTTP Code: {response.status_code}",
                    "response": response.text
                }

            return {
                "success": True,
                "translation": response.text.strip()
            }

        except requests.RequestException as error:
            return {
                "success": False,
                "error": f"Connection error: {error}"
            }

    def authenticate(self, username, password):
        # Il n'existe pas de route /authenticate.
        # On vérifie les identifiants en appelant le vrai service Java.
        data = {
            "text": "Hello",
            "sourceLanguage": "English",
            "targetLanguage": "Moroccan Darija (Arabic script)"
        }

        result = self.send_request(data, username, password)

        if result["success"]:
            return {
                "success": True,
                "message": "Authentication successful!"
            }

        return result

    def translate(self, text, source_language, username, password):
        data = {
            "text": text,
            "sourceLanguage": source_language,
            "targetLanguage": "Moroccan Darija (Arabic script)"
        }

        return self.send_request(data, username, password)
