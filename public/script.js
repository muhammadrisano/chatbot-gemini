document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    /**
     * Appends a message to the chat box.
     * @param {string} text - The message text.
     * @param {'user' | 'bot'} sender - The sender of the message.
     * @param {boolean} isThinking - Whether this is a temporary "thinking" message.
     * @returns {HTMLElement} The created message element.
     */
    const addMessage = (text, sender, isThinking = false) => {
        const messageElement = document.createElement('div');
        // Use different classes for user and bot for styling
        messageElement.classList.add('message', `${sender}-message`);
        if (isThinking) {
            messageElement.classList.add('thinking');
        }
   

        messageElement.textContent = text;
        chatBox.appendChild(messageElement);
        // Scroll to the latest message
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    };

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userMessage = userInput.value.trim();
        if (!userMessage) {
            return; // Don't send empty messages
        }

        // 1. Add the user's message to the chat box
        addMessage(userMessage, 'user');

        // 2. Show a temporary "Thinking..." message from the bot
        const thinkingMessageElement = addMessage('Thinking...', 'bot', true);

        // Clear the input field
        userInput.value = '';

        try {
            // 3. Send the user's message to the backend API
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    conversation: [{ role: 'user', text: userMessage }]
                }),
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();

            // 4. Replace the "Thinking..." message with the AI's actual response
            if (data && data.result) {
              console.log(data.result);
              
                   let content = data.result.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
                    content = content.replace(/\n/g, '<br>');

                thinkingMessageElement.innerHTML = content;
            } else {
                // Handle cases where the response is OK but there's no result
                thinkingMessageElement.textContent = 'Sorry, no response received.';
            }

        } catch (error) {
            console.error('Failed to get response:', error);
            // 5. Update the message to show an error state
            thinkingMessageElement.textContent = 'Failed to get response from server.';
            thinkingMessageElement.classList.add('error');
        } finally {
            // Clean up the 'thinking' state
            thinkingMessageElement.classList.remove('thinking');
        }
    });
});
