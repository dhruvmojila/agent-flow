import { CodeIcon } from '@radix-ui/react-icons';
import CodeNode from './CodeNode';

export const codeNodeContract = {
  type: 'code',
  name: 'Code',
  description: 'Executes custom JavaScript code.',
  icon: CodeIcon,
  component: CodeNode,
  settings: [
    { name: 'javascript', label: 'JavaScript', type: 'textarea', props: { rows: 15 } },
  ],
  defaultData: {
    label: 'Code',
    javascript: '// Access input data via the `data` variable\n// e.g., return { result: data.value * 2 }\n\nreturn { result: 1 };'
  },
};
