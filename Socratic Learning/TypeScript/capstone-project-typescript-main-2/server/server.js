import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';

function loadEnv() {
    if (!existsSync('.env')) return {};

    return Object.fromEntries(
        readFileSync('.env', 'utf8')
            .split('\n')
            .filter((line) => line.trim() && !line.trim().startsWith('#'))
            .map((line) => {
                const [key, ...value] = line.split('=');
                return [
                    key.trim(),
                    value
                        .join('=')
                        .trim()
                        .replace(/^['"]|['"]$/g, ''),
                ];
            })
    );
}

const env = loadEnv();
const apiKey = env.GEMINI_API_KEY;
const model = env.GEMINI_MODEL || 'gemini-2.5-flash';

if (!apiKey) {
    console.error('Missing GEMINI_API_KEY in .env');
    process.exit(1);
}

function sendJSON(response, status, data) {
    response.writeHead(status, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
    });
    response.end(JSON.stringify(data));
}

function readBody(request) {
    return new Promise((resolve, reject) => {
        let body = '';

        request.on('data', (chunk) => {
            body += chunk;

            if (body.length > 100_000) {
                reject(new Error('Request body is too large'));
                request.destroy();
            }
        });

        request.on('end', () => {
            try {
                resolve(JSON.parse(body));
            } catch {
                reject(new Error('Invalid JSON'));
            }
        });

        request.on('error', reject);
    });
}

const server = createServer(async (request, response) => {
    if (request.method === 'OPTIONS') {
        response.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
        });
        response.end();
        return;
    }

    if (request.method !== 'POST' || request.url !== '/api/chat') {
        sendJSON(response, 404, { code: 'ROUTE_NOT_FOUND', error: 'Not found' });
        return;
    }

    try {
        const { systemPrompt, messages } = await readBody(request);

        if (!Array.isArray(messages) || messages.length === 0) {
            sendJSON(response, 400, {
                code: 'CHAT_INVALID_REQUEST',
                error: 'Messages are required',
            });
            return;
        }

        const geminiResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': apiKey,
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{ text: systemPrompt }],
                    },
                    contents: messages.map(({ role, content }) => ({
                        role: role === 'assistant' ? 'model' : 'user',
                        parts: [{ text: content }],
                    })),
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 500,
                    },
                }),
            }
        );

        const result = await geminiResponse.json();

        if (!geminiResponse.ok) {
            sendJSON(response, geminiResponse.status, {
                code: 'GEMINI_API_ERROR',
                error: result.error?.message || 'Gemini request failed',
            });
            return;
        }

        const reply = result.candidates?.[0]?.content?.parts
            ?.map((part) => part.text || '')
            .join('')
            .trim();

        if (!reply) {
            sendJSON(response, 502, {
                code: 'CHAT_EMPTY_RESPONSE',
                error: 'Gemini returned an empty response',
            });
            return;
        }

        sendJSON(response, 200, { reply });
    } catch (error) {
        console.error(error);
        sendJSON(response, 500, {
            code: 'CHAT_SERVER_ERROR',
            error: 'The chat server could not process the request',
        });
    }
});

server.listen(3000, () => {
    console.log('Chat server running at http://localhost:3000');
});
