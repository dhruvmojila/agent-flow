import React, { useState, useEffect } from "react";
import useStore from "../store/useStore";
import "../styles/WorkflowList.css";

const WorkflowList = () => {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const { loadWorkflow, saveCurrentWorkflow } = useStore();

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      const response = await fetch("http://localhost:3001/api/workflows");
      if (!response.ok) throw new Error("Failed to fetch workflows");
      const data = await response.json();
      setWorkflows(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = async (workflow) => {
    try {
      await loadWorkflow(workflow.id);
      setSelectedWorkflow(workflow);
    } catch (err) {
      setError("Failed to load workflow: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this workflow?"))
      return;

    try {
      const response = await fetch(
        `http://localhost:3001/api/workflows/${id}`,
        {
          method: "DELETE",
        }
      );
      if (!response.ok) throw new Error("Failed to delete workflow");
      await fetchWorkflows();
    } catch (err) {
      setError("Failed to delete workflow: " + err.message);
    }
  };

  //   const handleDuplicate = async (workflow) => {
  //     try {
  //       const newWorkflow = {
  //         ...workflow,
  //         name: `${workflow.name} (Copy)`,
  //         id: undefined,
  //       };
  //       await saveCurrentWorkflow(newWorkflow);
  //       await fetchWorkflows();
  //     } catch (err) {
  //       setError("Failed to duplicate workflow: " + err.message);
  //     }
  //   };

  if (loading) return <div className="loading">Loading workflows...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="workflow-list">
      <h2>Saved Workflows</h2>
      <div className="list-container">
        {workflows.length === 0 ? (
          <div className="empty-state">
            <p>No workflows saved yet</p>
            <button
              className="new-workflow-btn"
              onClick={() => loadWorkflow(null)}
            >
              Create New Workflow
            </button>
          </div>
        ) : (
          workflows.map((workflow) => (
            <div
              key={workflow.id}
              className={`workflow-item ${
                selectedWorkflow?.id === workflow.id ? "selected" : ""
              }`}
            >
              <div className="workflow-info">
                <h3>{workflow.name}</h3>
              </div>
              <div className="workflow-actions">
                <button
                  className="action-btn open"
                  onClick={() => handleOpen(workflow)}
                >
                  Open
                </button>
                {/* <button
                  className="action-btn duplicate"
                  onClick={() => handleDuplicate(workflow)}
                >
                  Duplicate
                </button> */}
                <button
                  className="action-btn delete"
                  onClick={() => handleDelete(workflow.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default WorkflowList;
