import { GlobeIcon } from '@radix-ui/react-icons';
import ApiRequestNode from './ApiRequestNode';

export const apiRequestNodeContract = {
  type: 'apiRequest',
  name: 'API Request',
  description: 'Makes an external API call.',
  icon: GlobeIcon,
  component: ApiRequestNode,
  settings: [
    { name: 'url', label: 'URL', type: 'text' },
    { name: 'method', label: 'Method', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE'] },
    { name: 'headers', label: 'Headers', type: 'textarea', props: { rows: 5 } },
    { name: 'body', label: 'Body', type: 'textarea', props: { rows: 8 } },
  ],
  defaultData: {
    label: 'API Request',
    url: 'https://api.example.com/data',
    method: 'GET',
    headers: '{ "Content-Type": "application/json" }',
    body: '{ "key": "{{input.value}}" }',
  },
};
