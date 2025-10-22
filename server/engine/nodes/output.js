async function execute(node, inputs) {
  console.log(`Executing Output Node: ${node.data.label}`);
  console.log('Final Output:', inputs);
  // Output nodes typically represent the end of a flow and might send data somewhere.
  // For now, they just return their inputs.
  return inputs;
}

module.exports = { execute };
