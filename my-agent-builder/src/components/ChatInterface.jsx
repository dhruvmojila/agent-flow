import React, { useState, useCallback, useRef } from "react";
import { generateWorkflow } from "../services/workflowGenerator";
import useStore from "../store/useStore";
import "../styles/ChatInterface.css";

const ChatInterface = () => {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { setNodes, setEdges, fitView } = useStore();
  const timeoutRef = useRef(null);

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const showError = useCallback(
    (message) => {
      setError(message);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(clearError, 5000);
      setIsCollapsed(false); // Expand on error
    },
    [clearError]
  );

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && e.ctrlKey) {
      handleGenerate();
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setError("");
    try {
      const workflow = await generateWorkflow(prompt);
      setNodes(workflow.nodes);
      setEdges(workflow.edges);
      // Use React Flow's fitView to frame the new workflow
      setTimeout(() => fitView({ padding: 0.2 }), 100);
      setIsCollapsed(true); // Collapse after successful generation
    } catch (error) {
      console.error("Failed to generate workflow:", error);
      showError(
        error.response?.data?.error ||
          error.message ||
          "Failed to generate workflow"
      );
    } finally {
      setIsGenerating(false);
      setPrompt("");
    }
  };

  return (
    <div className={`chat-interface ${isCollapsed ? "collapsed" : ""}`}>
      <div className="chat-toggle" onClick={() => setIsCollapsed(!isCollapsed)}>
        {isCollapsed ? "✨" : "▼"}
      </div>
      <div className={`chat-container ${error ? "has-error" : ""}`}>
        {error && <div className="error-message">{error}</div>}
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Describe the workflow you want to create... (Ctrl+Enter to generate)"
          className="chat-input"
          disabled={isGenerating}
        />
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
          className="generate-button"
        >
          <div className="loading-indicator" />
          {isGenerating ? "Generating..." : "Generate Workflow"}
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;
