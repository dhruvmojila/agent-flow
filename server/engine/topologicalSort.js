function topologicalSort(nodes, edges) {
  const inDegree = new Map();
  const adjList = new Map();

  for (const node of nodes) {
    inDegree.set(node.id, 0);
    adjList.set(node.id, []);
  }

  for (const edge of edges) {
    // Increment in-degree of the target node
    inDegree.set(edge.target, inDegree.get(edge.target) + 1);
    // Add an edge from source to target in the adjacency list
    adjList.get(edge.source).push(edge.target);
  }

  const queue = [];
  for (const [nodeId, degree] of inDegree.entries()) {
    if (degree === 0) {
      queue.push(nodeId);
    }
  }

  const sortedOrder = [];
  while (queue.length > 0) {
    const u = queue.shift();
    sortedOrder.push(u);

    for (const v of adjList.get(u) || []) {
      inDegree.set(v, inDegree.get(v) - 1);
      if (inDegree.get(v) === 0) {
        queue.push(v);
      }
    }
  }

  if (sortedOrder.length !== nodes.length) {
    throw new Error('Cycle detected in the graph. Cannot execute.');
  }

  return sortedOrder;
}

module.exports = { topologicalSort };
