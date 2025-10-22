import { ChatBubbleIcon } from '@radix-ui/react-icons';
import LlmNode from './LlmNode';

export const llmNodeContract = {
  type: 'llm',
  name: 'LLM',
  description: 'Runs a prompt through a large language model.',
  icon: ChatBubbleIcon,
  component: LlmNode,
  settings: [
    { name: 'model', label: 'Model', type: 'select', options: ['gpt-4', 'gpt-3.5-turbo'] },
    { name: 'credentialId', label: 'Credential', type: 'credential_select' },
    { name: 'temperature', label: 'Temperature', type: 'number', props: { min: 0, max: 2, step: 0.1 } },
    { name: 'prompt', label: 'Prompt', type: 'textarea', props: { rows: 10 } },
  ],
  defaultData: {
    label: 'LLM',
    model: 'gpt-3.5-turbo',
    temperature: 0.7,
    prompt: 'Translate the input text to French: {{input.text}}',
  },
};
