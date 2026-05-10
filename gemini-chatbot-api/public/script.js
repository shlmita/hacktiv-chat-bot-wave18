const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

const conversation = [];

// Create chat bubble
function addMessage(role, text) {

  const messageDiv = document.createElement("div");

  messageDiv.classList.add("message", role);

  // wrapper
  const wrapper = document.createElement("div");
  wrapper.classList.add("message-wrapper", role);

  // icon
  const icon = document.createElement("div");
  icon.classList.add("icon");

  if (role === "user") {
    icon.innerHTML = "👤";
  } else {
    icon.innerHTML = "🤖";
  }

  // text
  const messageText = document.createElement("div");
  messageText.classList.add("message-text");
  messageText.textContent = text;

  messageDiv.appendChild(messageText);

  wrapper.appendChild(icon);
  wrapper.appendChild(messageDiv);

  chatBox.appendChild(wrapper);

  // auto scroll
  chatBox.scrollTop = chatBox.scrollHeight;

  return messageDiv;
}

// Handle form submit
chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const message = userInput.value.trim();

  if (!message) return;

  // Add user message to UI
  addMessage("user", message);

  // Save to conversation history
  conversation.push({
    role: "user",
    text: message,
  });

  // Clear input
  userInput.value = "";

  // Show temporary bot message
  const thinkingMessage = addMessage("model", "Thinking...");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        conversation: conversation,
      }),
    });

    // Check HTTP status
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();

    // Validate response
    if (data && data.result) {
      // Replace "Thinking..." with AI response
      thinkingMessage.textContent = data.result;

      // Save AI response to conversation history
      conversation.push({
        role: "model",
        text: data.result,
      });
    } else {
      thinkingMessage.textContent = "Sorry, no response received.";
    }
  } catch (error) {
    console.error("Chat Error:", error);

    thinkingMessage.textContent =
      "Failed to get response from server.";
  }
});