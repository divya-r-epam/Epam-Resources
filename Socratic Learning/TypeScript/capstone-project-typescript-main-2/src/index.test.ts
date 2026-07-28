// @ts-nocheck - This is a test file that uses Jest globals
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
require('@testing-library/jest-dom/extend-expect');

const htmlFilePath = path.resolve(__dirname, '../index.html');
const scriptFilePath = path.resolve(__dirname, '../dist/script.js');

const htmlContent = fs.readFileSync(htmlFilePath, 'utf8');
const scriptContent = fs.readFileSync(scriptFilePath, 'utf8');
const dom = new JSDOM(htmlContent, { runScripts: 'dangerously', resources: 'usable' });
const { window: domWindow } = dom;
const { document: domDocument } = dom;

// Simulate the script loading
const scriptEl = domDocument.createElement('script');
scriptEl.textContent = scriptContent;
domDocument.body.appendChild(scriptEl);

describe('HTML Content', () => {
    test('has semantic tags', () => {
        expect(domDocument.querySelector('header')).not.toBeNull();
        expect(domDocument.querySelector('nav')).not.toBeNull();
        expect(domDocument.querySelector('main')).not.toBeNull();
        expect(domDocument.querySelector('footer')).not.toBeNull();
        expect(domDocument.querySelector('section')).not.toBeNull();
        expect(domDocument.querySelector('article')).not.toBeNull();
    });

    test('has a subscribe form', () => {
        const form = domDocument.querySelector('form#newsletter-form');
        expect(form).not.toBeNull();
        expect(form?.querySelector('input#newsletter-input')).not.toBeNull();
        expect(form?.querySelector('button#subscribe-btn')).not.toBeNull();
    });

    test('has a chat box', () => {
        const chatBox = domDocument.querySelector('#chat-window');
        expect(chatBox).not.toBeNull();
        expect(chatBox?.querySelector('#chat-input')).not.toBeNull();
        expect(chatBox?.querySelector('#chat-send')).not.toBeNull();
        expect(chatBox?.querySelector('#chat-messages')).not.toBeNull();
    });
});

describe('Interactive Features', () => {
    test('subscribe form is interactive', async () => {
        const subscribeForm = domDocument.getElementById('newsletter-form');
        const emailInput = subscribeForm?.querySelector('input#newsletter-input');
        const subscribeMessage = domDocument.getElementById('newsletter-msg');

        if (emailInput) (emailInput as HTMLInputElement).value = 'test@example.com';
        subscribeForm?.dispatchEvent(new domWindow.Event('submit', { bubbles: true }));

        await new Promise((resolve) => setTimeout(resolve, 100));
        expect(subscribeMessage?.textContent).toBe('Thank you for subscribing!');
    });

    test('AI chat is interactive', async () => {
        const chatInput = domDocument.getElementById('chat-input');
        const chatSend = domDocument.getElementById('chat-send');
        const chatResponse = domDocument.getElementById('chat-messages');

        if (chatInput) (chatInput as HTMLInputElement).value = 'Tell me about cars';
        chatSend?.dispatchEvent(new domWindow.Event('click', { bubbles: true }));

        await new Promise((resolve) => setTimeout(resolve, 1100));
        expect(chatResponse?.textContent).toContain('cars');
    });
});

describe('TypeScript Guidelines', () => {
    test('used proper camelCase naming conventions', () => {
        const camelCaseRegex = /(?:const|let|var)\s+([a-z][a-zA-Z0-9]*)\s*=/g;
        let match;
        while ((match = camelCaseRegex.exec(scriptContent)) !== null) {
            expect(match[1]).toMatch(/^[a-z][a-zA-Z0-9]*$/);
        }
    });

    test('followed Single Responsibility Principle', () => {
        const functionDeclarations =
            scriptContent.match(/\bconst\s+([a-zA-Z_$][\w$]*)\s*=\s*\([^)]*\)\s*=>/g) || [];
        expect(functionDeclarations.length).toBeGreaterThanOrEqual(5);
    });

    test('used ES6 features', () => {
        expect(scriptContent).toContain('const');
        expect(scriptContent).toContain('let');
        expect(scriptContent).toContain('=>');
        expect(scriptContent).toContain('async');
        expect(scriptContent).toContain('await');
        expect(scriptContent).toContain('import');
        expect(scriptContent).toContain('export');
    });

    test('wrote clean and readable code', () => {
        const lines = scriptContent.split('\n');
        lines.forEach((line: string) => {
            expect(line.length).toBeLessThanOrEqual(120);
        });
    });

    test('used proper error handling', () => {
        expect(scriptContent).toContain('try');
        expect(scriptContent).toContain('catch');
        expect(scriptContent).toContain('console.error');
    });
});
