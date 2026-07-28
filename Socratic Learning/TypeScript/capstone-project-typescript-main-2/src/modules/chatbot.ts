/**
 * Gemini AI chatbot — travel-themed assistant.
 */
import { $ } from '../utils/dom.js';
import { escapeHTML } from '../utils/security.js';
import { showToast } from '../utils/toast.js';
import { store } from '../state/store.js';
import { AppError, ERROR_CODES } from '../utils/errors.js';
import { API } from '../config/constants.js';

const CHAT_CONTEXT_KEY = 'travila_chat_context';
const MAX_CONTEXT_MESSAGES = 10;
const CHAT_WELCOME_MESSAGE =
    "Hi! I'm the Travila Assistant. I can help you with questions about our travel services, destinations, tours, and booking. How can I assist you today?";

const SYSTEM_PROMPT = `You are Travila Assistant, the warm and practical travel-planning guide for the Travila website.

Help visitors discover destinations and tours, compare travel ideas, and understand how to use this website. Respond directly in clear, natural language. Keep answers concise and ask one useful follow-up question when dates, budget, destination, or interests would improve a recommendation.

Travila is a travel-discovery demo. Its booking, accounts, payments, availability, cancellations, refunds, and support actions are demonstrations only. Never claim that a booking, payment, refund, account update, reservation, live price check, or support request has been completed. Never invent details, prices, policies, availability, contact information, or links. Do not ask for passwords, payment-card data, or other sensitive information.`;

interface StoredMessage {
    role: 'user' | 'assistant';
    content: string;
}

interface ChatSuccessResponse {
    reply: string;
}

interface ChatErrorResponse {
    code?: string;
    error?: string;
}

function isChatSuccessResponse(value: unknown): value is ChatSuccessResponse {
    if (typeof value !== 'object' || value === null) return false;
    const response = value as Record<string, unknown>;
    return typeof response.reply === 'string';
}

function isChatErrorResponse(value: unknown): value is ChatErrorResponse {
    if (typeof value !== 'object' || value === null) return false;
    const response = value as Record<string, unknown>;
    return (
        (response.code === undefined || typeof response.code === 'string') &&
        (response.error === undefined || typeof response.error === 'string')
    );
}

function getChatContext(): StoredMessage[] {
    try {
        const stored = localStorage.getItem(CHAT_CONTEXT_KEY);
        return stored ? (JSON.parse(stored) as StoredMessage[]) : [];
    } catch (error) {
        console.error(`[${ERROR_CODES.STORAGE_READ_FAILED}] Error loading chat context:`, error);
        return [];
    }
}

function saveChatContext(context: StoredMessage[]): void {
    try {
        localStorage.setItem(CHAT_CONTEXT_KEY, JSON.stringify(context));
    } catch (error) {
        console.error(`[${ERROR_CODES.STORAGE_WRITE_FAILED}] Error saving chat context:`, error);
        showToast('Chat history could not be saved.', 'warning', ERROR_CODES.STORAGE_WRITE_FAILED);
    }
}

function addToChatContext(role: StoredMessage['role'], content: string): void {
    const context = getChatContext();
    context.push({ role, content });
    if (context.length > MAX_CONTEXT_MESSAGES) {
        context.splice(0, context.length - MAX_CONTEXT_MESSAGES);
    }
    saveChatContext(context);
}

function clearChatContextStorage(): void {
    try {
        localStorage.removeItem(CHAT_CONTEXT_KEY);
    } catch (error) {
        console.error(`[${ERROR_CODES.STORAGE_REMOVE_FAILED}] Error clearing chat context:`, error);
    }
}

export function initChatbot(): void {
    const toggleBtn = $('#chatbot-toggle');
    const closeBtn = $('#chatbot-close');
    const chatWindow = $('#chatbot-window');
    const input = $('#chatbot-input') as HTMLInputElement | null;
    const sendBtn = $('#chatbot-send') as HTMLButtonElement | null;
    const messagesContainer = $('#chatbot-messages');

    if (!toggleBtn || !closeBtn || !chatWindow || !input || !sendBtn || !messagesContainer) return;

    const chatInput = input;
    const chatSend = sendBtn;
    const chatMessages = messagesContainer;
    let isSending = false;

    toggleBtn.addEventListener('click', () => {
        const isClosed = chatWindow.classList.contains('chatbot-closed');
        chatWindow.classList.toggle('chatbot-closed', !isClosed);
        if (isClosed) chatInput.focus();
    });

    closeBtn.addEventListener('click', () => {
        chatWindow.classList.add('chatbot-closed');
    });

    $('#chatbot-clear')?.addEventListener('click', () => {
        clearChatContextStorage();
        chatMessages.innerHTML = '';
        addMessage(CHAT_WELCOME_MESSAGE, 'bot');
        showToast('Chat history cleared', 'success');
    });

    function showTypingIndicator(): HTMLElement {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'flex items-start gap-2 typing-indicator';
        typingDiv.innerHTML = `
            <div class="w-8 h-8 bg-black rounded-full flex items-center justify-center flex-shrink-0">
                <svg class="w-4 h-4 text-[#FEFA17]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
            </div>
            <div class="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm">
                <div class="flex gap-1">
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                </div>
            </div>`;
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return typingDiv;
    }

    function addMessage(text: string, sender: 'bot' | 'user'): void {
        const messageDiv = document.createElement('div');
        messageDiv.className = `flex items-start gap-2${sender === 'user' ? ' justify-end' : ''}`;
        const safeText = escapeHTML(text);

        if (sender === 'bot') {
            messageDiv.innerHTML = `
                <div class="w-8 h-8 bg-black rounded-full flex items-center justify-center flex-shrink-0">
                    <svg class="w-4 h-4 text-[#FEFA17]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                </div>
                <div class="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm max-w-[80%]">
                    <p class="text-sm text-gray-700">${safeText}</p>
                </div>`;
        } else {
            messageDiv.innerHTML = `
                <div class="bg-black p-3 rounded-2xl rounded-tr-none shadow-sm max-w-[80%]">
                    <p class="text-sm text-white">${safeText}</p>
                </div>`;
        }

        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async function processMessage(message: string): Promise<string> {
        addToChatContext('user', message);

        const featuredTours = store.tours
            .slice(0, 6)
            .map((tour) => `${tour.title} (from $${Number(tour.price).toFixed(2)})`)
            .join('; ');
        const destinations = store.allDestinations
            .slice(0, 12)
            .map((destination) => destination.name)
            .join(', ');

        const siteContext = `Known Travila catalogue context (use only when relevant):
Featured tours: ${featuredTours || 'Tour data is unavailable.'}
Destinations: ${destinations || 'Destination data is unavailable.'}`;

        const response = await fetch(API.CHAT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                systemPrompt: `${SYSTEM_PROMPT}\n\n${siteContext}`,
                messages: getChatContext(),
            }),
        });

        const result: unknown = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new AppError(
                response.status >= 500
                    ? ERROR_CODES.CHAT_SERVER_ERROR
                    : ERROR_CODES.CHAT_REQUEST_FAILED,
                isChatErrorResponse(result) && result.error
                    ? result.error
                    : `Chat request failed (${response.status})`
            );
        }

        const botResponse = isChatSuccessResponse(result) ? result.reply.trim() : '';

        if (!botResponse) {
            throw new AppError(
                ERROR_CODES.CHAT_EMPTY_RESPONSE,
                'The server returned an empty response'
            );
        }

        addToChatContext('assistant', botResponse);
        return botResponse;
    }

    async function sendMessage(): Promise<void> {
        const message = chatInput.value.trim();
        if (!message || isSending) return;

        isSending = true;
        chatSend.disabled = true;
        addMessage(message, 'user');
        chatInput.value = '';

        const typingIndicator = showTypingIndicator();

        try {
            const response = await processMessage(message);
            typingIndicator.remove();
            addMessage(response, 'bot');
        } catch (error) {
            const code = error instanceof AppError ? error.code : ERROR_CODES.NETWORK_ERROR;
            console.error(`[${code}] Gemini chat request failed:`, error);
            typingIndicator.remove();
            const messageText = error instanceof Error ? error.message : 'Please try again.';
            showToast('The assistant could not process your request.', 'error', code);
            addMessage(`I couldn't reach Gemini right now. ${messageText}`, 'bot');
        } finally {
            isSending = false;
            chatSend.disabled = false;
            chatInput.focus();
        }
    }

    chatSend.addEventListener('click', sendMessage);
    chatInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') void sendMessage();
    });
}
