import React from 'react';
import { nodeRegistry } from '../nodes/nodeRegistry';
import '../styles/NodePalette.css';

const onDragStart = (event, nodeType) => {
  event.dataTransfer.setData('application/reactflow', nodeType);
  event.dataTransfer.effectAllowed = 'move';
};

function NodePalette() {
  return (
    <aside className="node-palette">
      <h3>Nodes</h3>
      {Object.values(nodeRegistry).map((node) => {
        const Icon = node.icon;
        return (
          <div
            key={node.type}
            className="dndnode"
            onDragStart={(event) => onDragStart(event, node.type)}
            draggable
            title={node.description}
          >
            <Icon style={{ marginRight: '8px' }} />
            {node.name}
          </div>
        );
      })}
    </aside>
  );
}

export default NodePalette;
