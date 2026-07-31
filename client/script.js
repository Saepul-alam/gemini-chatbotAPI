const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

let conversation = [];


/**
 * Escape HTML agar aman
 */
function escapeHTML(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}


/**
 * Tambahkan pesan ke chat box
 */
function addMessage(role, text) {
  const messageElement = document.createElement("div");

  messageElement.classList.add(
    "message",
    role
  );

  if (role === "model") {
    if (window.marked) {
      messageElement.innerHTML = marked.parse(text);
    } else {
      messageElement.innerHTML = escapeHTML(text);
    }
  } else {
    messageElement.textContent = text;
  }

  chatBox.appendChild(messageElement);

  chatBox.scrollTop = chatBox.scrollHeight;

  return messageElement;
}


/**
 * Kirim pesan ke Gemini API
 */
chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = userInput.value.trim();

  if (!message) return;


  // tampilkan pesan user
  addMessage("user", message);


  // kosongkan input
  userInput.value = "";


  // simpan history user
  conversation.push({
    role: "user",
    text: message,
  });


  // tampilkan loading
  const thinkingMessage = addMessage(
    "model",
    "🤖 Thinking..."
  );


  try {

    const response = await fetch(
      "http://localhost:3000/api/chat",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          conversation,
        }),
      }
    );


    if (!response.ok) {
      throw new Error(
        `Server error: ${response.status}`
      );
    }


    const data = await response.json();


    if (!data.result) {
      thinkingMessage.innerHTML =
        "⚠️ Sorry, no response received.";

      return;
    }


    // update jawaban AI
    thinkingMessage.innerHTML =
      marked.parse(data.result);


    // simpan history AI
    conversation.push({
      role: "model",
      text: data.result,
    });


  } catch (error) {

    console.error(
      "Chat error:",
      error
    );


    thinkingMessage.innerHTML =
      "❌ Failed to get response from server.";

  }

});



/**
 * Enter = kirim pesan
 * Shift + Enter = baris baru
 */
userInput.addEventListener(
  "keydown",
  (event) => {

    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();

      chatForm.requestSubmit();
    }

  }
);