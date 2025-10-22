import useStore from '../store/useStore';

export function useNodeStatus(nodeId) {
  const status = useStore((state) => {
    if (state.viewMode === 'view') {
      if (!state.selectedExecution) return null;
      const log = state.selectedExecution.logs.find(l => l.nodeId === nodeId);
      return log ? log.status : null;
    }
    // In 'edit' mode, use the live execution state
    return state.executionState[nodeId]?.status;
  });
  return status;
}
