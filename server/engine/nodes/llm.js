import db from "../../database.js";
import { decrypt } from "../../crypto.js";
import Groq from "groq-sdk";

// Helper function to get a value from a nested object using a string path
function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, part) => acc && acc[part], obj);
}

// Helper function to replace placeholders like {{input.text}}
function resolveTemplate(template, inputs) {
  // Get the first input value
  const primaryInput = Object.values(inputs)[0] || {};

  return template.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
    const trimmedKey = key.trim();

    // Handle {{input.property}} format
    if (trimmedKey.startsWith("input.")) {
      const propertyPath = trimmedKey.substring(6); // Remove 'input.'
      const value = getNestedValue(primaryInput, propertyPath);
      return value !== undefined ? value : match;
    }

    // Handle {{inputName.property}} format (for named inputs)
    const value = getNestedValue(inputs, trimmedKey);
    return value !== undefined ? value : match;
  });
}

async function execute(node, inputs) {
  const { model, temperature, prompt, credentialId } = node.data;

  if (!credentialId) {
    throw new Error("Credential is required for the LLM node.");
  }

  const apiKey = await new Promise((resolve, reject) => {
    db.get(
      "SELECT encrypted_data FROM credentials WHERE id = ?",
      [credentialId],
      (err, row) => {
        if (err) {
          return reject(
            new Error("Failed to retrieve credential from database.")
          );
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
      }
    );
  });

  let resolvedPrompt = resolveTemplate(prompt, inputs);

  if (resolvedPrompt === prompt && Object.keys(inputs).length > 0) {
    const inputContext = JSON.stringify(inputs, null, 2);
    resolvedPrompt = `${prompt}\n\nInput Data:\n${inputContext}`;
  }

  const groq = new Groq({
    apiKey: apiKey,
  });

  try {
    const completion = await groq.chat.completions.create({
      model,
      messages: [{ role: "user", content: resolvedPrompt }],
      temperature:
        typeof temperature === "number" ? temperature : parseFloat(temperature),
    });

    return { response: completion.choices[0].message.content };
  } catch (error) {
    throw new Error(`Groq API request failed: ${error.message}`);
  }
}

export { execute };
