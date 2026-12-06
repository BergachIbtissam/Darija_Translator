
import axios from 'axios';
import ApiConfig from './config/ApiConfig';

class TranslatorClient {
  async translate(text, sourceLanguage, username, password) {
    try {
      const response = await axios.post(
          ApiConfig.BASE_URL + ApiConfig.TRANSLATE_URL,
          {
            text: text,
            sourceLanguage: sourceLanguage,
            targetLanguage: 'Moroccan Darija',
          },
          {
            auth: {
              username: username,
              password: password,
            },
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'text/plain',
            },
            timeout: ApiConfig.TIMEOUT,
          }
      );

      return {
        success: true,
        translation:
            typeof response.data === 'string'
                ? response.data
                : JSON.stringify(response.data),
      };

    } catch (error) {
      let message = 'Une erreur est survenue.';

      if (error.response) {
        switch (error.response.status) {
          case 400:
            message = 'Requête invalide. Vérifie le texte envoyé.';
            break;
          case 401:
            message = 'Identifiants incorrects.';
            break;
          case 403:
            message = 'Accès refusé.';
            break;
          case 404:
            message = 'Endpoint introuvable.';
            break;
          case 500:
            message = 'Erreur interne du serveur.';
            break;
          default:
            message = `Erreur HTTP : ${error.response.status}`;
        }
      } else if (error.code === 'ECONNABORTED') {
        message = 'Le serveur met trop de temps à répondre.';
      } else {
        message = 'Impossible de contacter le serveur. Vérifie le réseau et son adresse IP.';
      }

      return {
        success: false,
        error: message,
      };
    }
  }
}

export default new TranslatorClient();
