async function execute(node, inputs) {
  console.log(`Executing Input Node: ${node.data.label}`);
  // Input nodes pass their configured data as output.
  return { value: node.data.label };
}

module.exports = { execute };
