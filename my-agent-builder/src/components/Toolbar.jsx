import React from 'react';
import useStore from '../store/useStore';

const Toolbar = () => {
  const {
    saveWorkflow,
    loadWorkflow,
    runWorkflow,
    newWorkflow,
    workflowName,
    setWorkflowName,
    workflowId,
  } = useStore();

  const handleSave = () => {
    if (!workflowId) {
      const name = prompt('Enter workflow name:');
      if (name) {
        setWorkflowName(name);
        saveWorkflow();
      }
    } else {
      saveWorkflow();
    }
  };

  const handleLoad = async () => {
    const API_URL = 'http://localhost:3001';
    try {
      const response = await fetch(`${API_URL}/api/workflows`);
      if (!response.ok) throw new Error('Failed to fetch workflows');
      const workflows = await response.json();
      const id = prompt(
        'Enter workflow ID to load:\n\n' +
          workflows.map((wf) => `${wf.name} (${wf.id})`).join('\n')
      );
      if (id) {
        loadWorkflow(id);
      }
    } catch (error) {
      console.error(error);
      alert('Error fetching workflows.');
    }
  };

  return (
    <div className="toolbar">
      <button onClick={newWorkflow}>New</button>
      <button onClick={handleSave}>Save</button>
      <button onClick={handleLoad}>Load</button>
      <input 
        type="text" 
        value={workflowName}
        onChange={(e) => setWorkflowName(e.target.value)}
        placeholder="Workflow Name"
      />
      <div style={{ marginLeft: 'auto' }}>
        <button onClick={runWorkflow} style={{ backgroundColor: '#4CAF50', color: 'white' }}>Run</button>
      </div>
    </div>
  );
};

export default Toolbar;
