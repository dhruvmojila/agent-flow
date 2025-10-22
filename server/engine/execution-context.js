class ExecutionContext {
  constructor() {
    this.nodeOutputs = new Map();
  }

  setOutput(nodeId, output) {
    this.nodeOutputs.set(nodeId, output);
  }

  getOutput(nodeId) {
    return this.nodeOutputs.get(nodeId);
  }

  getMultipleOutputs(nodeIds) {
    const inputs = {};
    for (const id of nodeIds) {
        // For simplicity, we can flatten inputs if multiple, 
        // or handle them as an array. Here we just take the last one for a given name.
        const output = this.getOutput(id);
        if (output) {
            Object.assign(inputs, output);
        }
    }
    return inputs;
  }
}

module.exports = ExecutionContext;
