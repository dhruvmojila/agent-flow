import { EnterIcon } from '@radix-ui/react-icons';
import InputNode from './InputNode';

export const inputNodeContract = {
  type: 'input',
  name: 'Input Node',
  description: 'Represents an input to the workflow.',
  icon: EnterIcon,
  component: InputNode,
  settings: [
    { name: 'label', label: 'Label', type: 'text' },
  ],
  defaultData: {
    label: 'Input Node',
  },
};
