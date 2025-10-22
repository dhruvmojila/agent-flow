import db from '../../database.js';
import { decrypt } from '../../crypto.js';
import fetch from 'node-fetch';

// Helper function to get a value from a nested object using a string path
function getNestedValue(obj, path) {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
}

// Helper function to replace placeholders like {{input.text}}
function resolveTemplate(template, inputs) {
    // This is a simplified version. A more robust solution would handle multiple inputs
    // and different template formats.
    const primaryInput = Object.values(inputs)[0] || {}; // Use the first input available
    return template.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
        const [inputName, ...rest] = key.trim().split('.');
        if (inputName === 'input' && primaryInput.hasOwnProperty(rest.join('.'))) {
             return getNestedValue({input: primaryInput}, key.trim());
        }
        return getNestedValue(inputs, key.trim()) || match;
    });
}


async function execute(node, inputs) {
    const { model, temperature, prompt, credentialId } = node.data;

    if (!credentialId) {
        throw new Error("Credential is required for the LLM node.");
    }

    const apiKey = await new Promise((resolve, reject) => {
        db.get("SELECT encrypted_data FROM credentials WHERE id = ?", [credentialId], (err, row) => {
            if (err) {
                return reject(new Error("Failed to retrieve credential from database."));
            }
            if (!row) {
                return reject(new Error("Credential not found."));
            }
            try {
                const decryptedKey = decrypt(row.encrypted_data);
                resolve(decryptedKey);
            } catch (e) {
                reject(new Error("Failed to decrypt credential."));
            }
        });
    });

    const resolvedPrompt = resolveTemplate(prompt, inputs);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: resolvedPrompt }],
            temperature,
        }),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`OpenAI API request failed: ${response.status} ${response.statusText} - ${errorBody}`);
    }

    const data = await response.json();
    return { response: data.choices[0].message.content };
}

export { execute };