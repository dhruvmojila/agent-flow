import useStore from '../store/useStore';

export function useNodeStatus(nodeId) {
  const status = useStore((state) => state.executionState[nodeId]?.status);
  return status;
}
