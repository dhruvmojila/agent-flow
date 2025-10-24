import { CodeIcon } from "@radix-ui/react-icons";
import CodeNode from "./CodeNode";

export const codeNodeContract = {
  type: "code",
  name: "Code",
  description: "Executes custom JavaScript code.",
  icon: CodeIcon,
  component: CodeNode,
  settings: [
    {
      name: "javascript",
      label: "JavaScript Code",
      type: "textarea",
      props: { rows: 15 },
      description:
        "Write your JavaScript code here. Access input data using the `inputs` object.",
      required: true,
    },
  ],
  defaultData: {
    label: "Code",
    javascript:
      "// Access input data via the `data` variable\n// e.g., return { result: data.value * 2 }\n\nreturn { result: 1 };",
  },
};
