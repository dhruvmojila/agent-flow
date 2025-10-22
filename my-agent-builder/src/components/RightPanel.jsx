import React, { useState } from 'react';
import useStore from '../store/useStore';
import { nodeRegistry } from '../nodes/nodeRegistry';
import ExecutionPanel from './ExecutionPanel';
import CredentialManager from './CredentialManager';
import CredentialSelector from './CredentialSelector';
import '../styles/RightPanel.css';
import '../styles/ExecutionPanel.css';

const NodeSettings = () => {
  const { selectedNode, updateNodeData } = useStore();

  if (!selectedNode) {
    return <p>Select a node to see its settings.</p>;
  }

  const contract = nodeRegistry[selectedNode.type];
  if (!contract) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    updateNodeData(selectedNode.id, { [name]: value });
  };

  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    updateNodeData(selectedNode.id, { [name]: parseFloat(value) });
  };

  return (
    <>
      <h3>{contract.name} Settings</h3>
      <p>{contract.description}</p>
      <hr />
      {contract.settings.map((setting) => (
        <div key={setting.name} className="setting">
          <label>{setting.label}</label>
          {setting.type === 'text' && (
            <input
              type="text"
              name={setting.name}
              value={selectedNode.data[setting.name] || ''}
              onChange={handleInputChange}
            />
          )}
          {setting.type === 'textarea' && (
            <textarea
              name={setting.name}
              value={selectedNode.data[setting.name] || ''}
              onChange={handleInputChange}
              {...setting.props}
            />
          )}
          {setting.type === 'number' && (
            <input
              type="number"
              name={setting.name}
              value={selectedNode.data[setting.name] || 0}
              onChange={handleNumberChange}
              {...setting.props}
            />
          )}
          {setting.type === 'select' && (
            <select
              name={setting.name}
              value={selectedNode.data[setting.name]}
              onChange={handleInputChange}
            >
              {setting.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          )}
          {setting.type === 'credential_select' && (
            <CredentialSelector setting={setting} />
          )}
        </div>
      ))}
    </>
  );
};

function RightPanel() {
  const [activeTab, setActiveTab] = useState('settings');
  const { workflowId } = useStore();

  return (
    <aside className="right-panel">
      <div className="tabs">
        <button 
          className={activeTab === 'settings' ? 'active' : ''} 
          onClick={() => setActiveTab('settings')}
        >
          Settings
        </button>
        <button 
          className={activeTab === 'executions' ? 'active' : ''} 
          onClick={() => setActiveTab('executions')}
          disabled={!workflowId}
        >
          Executions
        </button>
        <button 
          className={activeTab === 'credentials' ? 'active' : ''} 
          onClick={() => setActiveTab('credentials')}
        >
          Credentials
        </button>
      </div>
      <div className="panel-content">
        {activeTab === 'settings' && <NodeSettings />}
        {activeTab === 'executions' && <ExecutionPanel />}
        {activeTab === 'credentials' && <CredentialManager />}
      </div>
    </aside>
  );
}

export default RightPanel;