import React from 'react';
import useStore from '../store/useStore';
import { nodeRegistry } from '../nodes/nodeRegistry';
import '../styles/SettingsPanel.css';

function SettingsPanel() {
  const { selectedNode, updateNodeData } = useStore();

  if (!selectedNode) {
    return (
      <aside className="settings-panel">
        <h3>Settings</h3>
        <p>Select a node to see its settings.</p>
      </aside>
    );
  }

  const contract = nodeRegistry[selectedNode.type];
  if (!contract) {
    return null; // Or show an error
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    updateNodeData(selectedNode.id, { [name]: value });
  };

  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    updateNodeData(selectedNode.id, { [name]: parseFloat(value) });
  }

  return (
    <aside className="settings-panel">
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
        </div>
      ))}
    </aside>
  );
}

export default SettingsPanel;