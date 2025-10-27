import express from "express";
import Groq from "groq-sdk";

const router = express.Router();

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

router.post("/generate-workflow", async (req, res) => {
  const { systemPrompt, userPrompt } = req.body;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: "json_object" },
    });
    // Parse the response to ensure it's valid JSON
    console.log(completion.choices[0].message.content);

    try {
      const workflowJson = JSON.parse(completion.choices[0].message.content);

      // Basic validation of the workflow structure
      if (
        !workflowJson.nodes ||
        !workflowJson.edges ||
        !Array.isArray(workflowJson.nodes) ||
        !Array.isArray(workflowJson.edges)
      ) {
        throw new Error("Invalid workflow structure");
      }

      // TODO: Add more detailed validation of nodes and edges

      res.json(workflowJson);
    } catch (parseError) {
      console.error("Failed to parse workflow JSON:", parseError);
      res.status(400).json({ error: "Invalid workflow generation output" });
    }
  } catch (error) {
    console.error("Groq API error:", error);
    res.status(500).json({ error: "Failed to generate workflow" });
  }
});

export default router;
