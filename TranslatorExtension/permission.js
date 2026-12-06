
document.getElementById("allowMic").addEventListener("click", async () => {

    const message = document.getElementById("message");
    const button = document.getElementById("allowMic");

    try {

        // Request microphone permission
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        // Stop microphone tracks after permission is granted
        stream.getTracks().forEach(track => track.stop());

        // Success message
        message.innerHTML =
            '<i class="fa-solid fa-circle-check"></i> Microphone authorized successfully!';

        message.className = "success";

        button.innerHTML =
            '<i class="fa-solid fa-check"></i> Microphone Authorized';

        button.disabled = true;

    } catch (error) {

        console.error("Microphone permission error:", error);

        message.textContent =
            "Error: " + error.name + " - " + error.message;

        message.className = "error";
    }

});
