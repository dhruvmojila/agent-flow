async function execute(node, inputs) {
  console.log(`Executing Trigger Node: ${node.data.label}`);
  // Trigger nodes typically don't have inputs and just start the flow.
  return { triggered: true };
}

module.exports = { execute };
