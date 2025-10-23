import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pathToFileURL } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const contractsDir = path.join(__dirname, "contracts");

const nodeRegistry = {};

const files = fs.readdirSync(contractsDir);

for (const file of files) {
  if (file.endsWith(".js")) {
    // Assuming all js files in this dir are contracts
    const contractPath = path.join(contractsDir, file);

    const contractModule = await import(pathToFileURL(contractPath).href);
    const contractName = Object.keys(contractModule)[0];
    const contract = contractModule[contractName];
    if (contract && contract.type) {
      nodeRegistry[contract.type] = contract;
    }
  }
}

export default nodeRegistry;
