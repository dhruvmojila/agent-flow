import fetch from "node-fetch";
import db from "../../database.js";
import { decrypt } from "../../crypto.js";

function resolveVariables(template, inputs) {
  if (typeof template !== "string") return template;
  return template.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
    const value = path.split(".").reduce((obj, key) => obj && obj[key], inputs);
    return value !== undefined ? value : match;
  });
}

async function execute(node, inputs) {
  const {
    url,
    method,
    headers: rawHeaders,
    body: rawBody,
    credentialId,
  } = node.data;

  if (!url) {
    throw new Error("URL is required for API Request node.");
  }

  // Get API credentials if specified
  let credentials = {};
  if (credentialId) {
    try {
      const result = await new Promise((resolve, reject) => {
        db.get(
          "SELECT encrypted_data FROM credentials WHERE id = ?",
          [credentialId],
          (err, row) => {
            if (err) reject(err);
            else resolve(row);
          }
        );
      });

      if (result) {
        credentials = JSON.parse(decrypt(result.encrypted_data));
      }
    } catch (error) {
      console.error("Credential error:", error);
      throw new Error(`Failed to retrieve API credentials: ${error.message}`);
    }
  }

  try {
    // Resolve variables in URL
    const resolvedUrl = resolveVariables(url, inputs);

    // Parse and resolve headers
    let headers = {};
    try {
      const parsedHeaders =
        typeof rawHeaders === "string"
          ? JSON.parse(rawHeaders)
          : rawHeaders || {};

      // Merge credentials into headers
      headers = {
        ...parsedHeaders,
        ...(credentials.headers || {}),
      };

      // Resolve any variables in header values
      Object.keys(headers).forEach((key) => {
        headers[key] = resolveVariables(headers[key], inputs);
      });
    } catch (error) {
      console.error("Headers error:", error);
      throw new Error(`Invalid headers format: ${error.message}`);
    }

    // Parse and resolve body
    let body;
    if (rawBody) {
      try {
        const parsedBody =
          typeof rawBody === "string" ? JSON.parse(rawBody) : rawBody;
        body = JSON.stringify(parsedBody);
        body = resolveVariables(body, inputs);
      } catch (error) {
        console.error("Body error:", error);
        throw new Error(`Invalid body format: ${error.message}`);
      }
    }

    console.log(`Making ${method || "GET"} request to: ${resolvedUrl}`);

    // Make the request
    const response = await fetch(resolvedUrl, {
      method: method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      ...(body && { body }),
    });

    // Parse response
    let data;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      throw new Error(
        `Request failed with status ${response.status}: ${JSON.stringify(data)}`
      );
    }

    return {
      statusCode: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      data,
    };
  } catch (error) {
    console.error("API Request error:", error);
    throw new Error(`API Request failed: ${error.message}`);
  }
}

export { execute };
