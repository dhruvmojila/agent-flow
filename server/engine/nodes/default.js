async function execute(node, inputs) {
  console.log(`Executing Default Node: ${node.data.label}`);
  console.log('Inputs:', inputs);
  // Default nodes just pass through the input for now.
  return inputs;
}

module.exports = { execute };
