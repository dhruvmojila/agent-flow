import { nodeRegistry } from '../nodeRegistry.js';

// Validate a single node structure
const validateNode = (node) => {
  const errors = [];
  
  // Check required fields
  if (!node.id) errors.push(`Node is missing 'id' field`);
  if (!node.type) errors.push(`Node is missing 'type' field`);
  if (!node.position || typeof node.position.x !== 'number' || typeof node.position.y !== 'number') {
    errors.push(`Node ${node.id || 'unknown'} has invalid position`);
  }
  if (!node.data) errors.push(`Node ${node.id || 'unknown'} is missing 'data' field`);

  // Validate node type
  if (!nodeRegistry[node.type]) {
    errors.push(`Node ${node.id || 'unknown'} has invalid type: ${node.type}`);
    return errors;
  }

  // Validate node data against contract
  const contract = nodeRegistry[node.type];
  const requiredSettings = contract.settings?.filter(s => s.required) || [];
  
  requiredSettings.forEach(setting => {
    if (node.data[setting.name] === undefined) {
      errors.push(`Node ${node.id} is missing required setting: ${setting.name}`);
    }
  });

  return errors;
};

// Validate edge structure
const validateEdge = (edge, nodes) => {
  const errors = [];

  if (!edge.id) errors.push('Edge is missing id');
  if (!edge.source) errors.push(`Edge ${edge.id || 'unknown'} is missing source`);
  if (!edge.target) errors.push(`Edge ${edge.id || 'unknown'} is missing target`);

  // Validate source and target nodes exist
  if (!nodes.find(n => n.id === edge.source)) {
    errors.push(`Edge ${edge.id} references non-existent source node: ${edge.source}`);
  }
  if (!nodes.find(n => n.id === edge.target)) {
    errors.push(`Edge ${edge.id} references non-existent target node: ${edge.target}`);
  }

  return errors;
};

// Validate workflow has required node types
const validateWorkflowStructure = (nodes) => {
  const errors = [];
  const nodeTypes = nodes.map(n => n.type);

  // Check for trigger node
  if (!nodeTypes.includes('trigger')) {
    errors.push('Workflow must contain at least one trigger node');
  }

  // Check for output node
  if (!nodeTypes.includes('output')) {
    errors.push('Workflow must contain at least one output node');
  }

  return errors;
};

// Main validation function
export const validateWorkflow = (workflow) => {
  const errors = [];

  // Basic structure validation
  if (!workflow || typeof workflow !== 'object') {
    return ['Invalid workflow: must be an object'];
  }

  if (!Array.isArray(workflow.nodes)) {
    return ['Invalid workflow: nodes must be an array'];
  }

  if (!Array.isArray(workflow.edges)) {
    return ['Invalid workflow: edges must be an array'];
  }

  // Validate individual nodes
  workflow.nodes.forEach(node => {
    errors.push(...validateNode(node));
  });

  // Validate workflow structure
  errors.push(...validateWorkflowStructure(workflow.nodes));

  // Validate edges
  workflow.edges.forEach(edge => {
    errors.push(...validateEdge(edge, workflow.nodes));
  });

  return errors;
};

// Helper function to apply default positions if missing
export const applyDefaultPositions = (workflow) => {
  const SPACING = 200;
  let currentX = 100;
  let currentY = 100;

  workflow.nodes = workflow.nodes.map(node => {
    if (!node.position || typeof node.position.x !== 'number') {
      node.position = { x: currentX, y: currentY };
      currentX += SPACING;
      // Start a new row if we've placed too many nodes horizontally
      if (currentX > 1000) {
        currentX = 100;
        currentY += SPACING;
      }
    }
    return node;
  });

  return workflow;
};