import { inputNodeContract } from './inputNode.contract';
import { defaultNodeContract } from './defaultNode.contract';
import { outputNodeContract } from './outputNode.contract';
import { triggerNodeContract } from './triggerNode.contract';
import { llmNodeContract } from './llmNode.contract';
import { apiRequestNodeContract } from './apiRequestNode.contract';
import { codeNodeContract } from './codeNode.contract';

export const nodeRegistry = {
  [inputNodeContract.type]: inputNodeContract,
  [defaultNodeContract.type]: defaultNodeContract,
  [outputNodeContract.type]: outputNodeContract,
  [triggerNodeContract.type]: triggerNodeContract,
  [llmNodeContract.type]: llmNodeContract,
  [apiRequestNodeContract.type]: apiRequestNodeContract,
  [codeNodeContract.type]: codeNodeContract,
};
