import { Component1Icon } from '@radix-ui/react-icons';
import DefaultNode from './DefaultNode';

export const defaultNodeContract = {
  type: 'default',
  name: 'Default Node',
  description: 'A standard processing node.',
  icon: Component1Icon,
  component: DefaultNode,
  settings: [
    { name: 'label', label: 'Label', type: 'text' },
  ],
  defaultData: {
    label: 'Default Node',
  },
};
