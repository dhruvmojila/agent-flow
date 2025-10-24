import { GlobeIcon } from "@radix-ui/react-icons";
import ApiRequestNode from "./ApiRequestNode";

export const apiRequestNodeContract = {
  type: "apiRequest",
  name: "API Request",
  description: "Makes an external API call.",
  icon: GlobeIcon,
  component: ApiRequestNode,
  settings: [
    { name: "url", label: "URL", type: "text", required: true },
    {
      name: "method",
      label: "Method",
      type: "select",
      options: ["GET", "POST", "PUT", "DELETE"],
    },
    {
      name: "credentialId",
      label: "API Credential",
      type: "credential_select",
      description: "Optional: Select an API credential to use",
    },
    {
      name: "headers",
      label: "Headers",
      type: "textarea",
      props: { rows: 5 },
      description: "Optional: Add request headers in JSON format",
    },
    {
      name: "body",
      label: "Body",
      type: "textarea",
      props: { rows: 8 },
      description:
        "Optional: Add request body in JSON format. Use {{input.field}} to reference input data",
    },
  ],
  defaultData: {
    label: "API Request",
    url: "https://api.example.com/data",
    method: "GET",
    headers: '{ "Content-Type": "application/json" }',
    body: '{ "key": "{{input.value}}" }',
  },
};
