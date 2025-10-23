export const inputNodeContract = {
  type: 'input',
  name: 'Input Node',
  description: 'Represents an input to the workflow.',
  settings: [
    { name: 'label', label: 'Label', type: 'text' },
  ],
  defaultData: {
    label: 'Input Node',
  },
};
