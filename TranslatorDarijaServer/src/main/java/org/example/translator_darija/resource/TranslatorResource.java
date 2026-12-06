

//http://localhost:8080/TranslatorDarija/TranslatorDarija/api/translator/translate?text=Hello%20how%20are%20you&sourceLanguage=English&targetLanguage=Moroccan%20Darija
package org.example.translator_darija.resource;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import org.example.translator_darija.model.TranslationRequest;
import org.example.translator_darija.service.TranslationService;

@Path("/translator")
public class TranslatorResource {

    @POST
    @Path("/translate")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.TEXT_PLAIN)
    @RolesAllowed("TranslatorLLM")
    public Response translate(TranslationRequest request) {

        if (request == null ||
                request.getText() == null ||
                request.getText().isBlank()) {

            return Response.status(400)
                    .entity("Le texte est obligatoire.")
                    .build();
        }

        if (request.getSourceLanguage() == null ||
                request.getSourceLanguage().isBlank() ||
                request.getTargetLanguage() == null ||
                request.getTargetLanguage().isBlank()) {

            return Response.status(400)
                    .entity("Les deux langues sont obligatoires.")
                    .build();
        }

        try {
            TranslationService service = new TranslationService();

            String result = service.translate(request);

            return Response.ok(result).build();

        } catch (Exception e) {
            e.printStackTrace();

            return Response.status(500)
                    .entity("Erreur de traduction : " + e.getMessage())
                    .build();
        }
    }
}