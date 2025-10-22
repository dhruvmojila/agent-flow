import { PlayIcon } from '@radix-ui/react-icons';
import TriggerNode from './TriggerNode';

export const triggerNodeContract = {
  type: 'trigger',
  name: 'Trigger',
  description: 'Manually starts the workflow.',
  icon: PlayIcon,
  component: TriggerNode,
  settings: [],
  defaultData: {
    label: 'Manual Trigger',
  },
};
