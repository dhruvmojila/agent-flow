import { ExitIcon } from '@radix-ui/react-icons';
import OutputNode from './OutputNode';

export const outputNodeContract = {
  type: 'output',
  name: 'Output Node',
  description: 'Represents an output from the workflow.',
  icon: ExitIcon,
  component: OutputNode,
  settings: [
    { name: 'label', label: 'Label', type: 'text' },
  ],
  defaultData: {
    label: 'Output Node',
  },
};
