import vm from "vm";
import { AsyncLocalStorage } from "async_hooks";

async function execute(node, inputs) {
  const { javascript } = node.data;

  if (!javascript) {
    throw new Error("Code is required for Code node.");
  }

  try {
    // Create a sandbox with limited access
    const sandbox = {
      inputs,
      console: {
        log: (...args) => console.log("Code Node:", ...args),
        error: (...args) => console.error("Code Node:", ...args),
      },
      // Add safe globals
      setTimeout: setTimeout,
      clearTimeout: clearTimeout,
      setInterval: setInterval,
      clearInterval: clearInterval,
      Promise: Promise,
      // Math and JSON are safe
      Math: Math,
      JSON: JSON,
      // Date for time operations
      Date: Date,
      // Result holder
      __result: undefined,
    };

    // Create a context with the sandbox
    const context = vm.createContext(sandbox);

    // Wrap the code to capture the result
    const wrappedCode = `
      (async function() {
        ${javascript}
      })().then(result => {
        __result = result;
      }).catch(error => {
        throw error;
      });
    `;

    // Execute the code with a timeout
    const script = new vm.Script(wrappedCode);
    script.runInContext(context, {
      timeout: 5000, // 5 second timeout
      breakOnSigint: true,
    });

    // Wait for the async execution to complete
    // Poll for result with timeout
    const startTime = Date.now();
    const maxWaitTime = 6000; // 6 seconds total (including execution time)

    while (
      sandbox.__result === undefined &&
      Date.now() - startTime < maxWaitTime
    ) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }

    return {
      result: sandbox.__result === undefined ? null : sandbox.__result,
    };
  } catch (error) {
    console.error("Code execution error:", error);
    throw new Error(`Code execution failed: ${error.message}`);
  }
}

export { execute };
