export const outputNodeContract = {
  type: 'output',
  name: 'Output Node',
  description: 'Represents an output from the workflow.',
  settings: [
    { name: 'label', label: 'Label', type: 'text' },
  ],
  defaultData: {
    label: 'Output Node',
  },
};
