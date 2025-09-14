// Utility function to get environment variables in client components
export function getEnvVariable(key) {
  // In client components, we can only access NEXT_PUBLIC_ variables
  // that are set at build time
  if (typeof window !== 'undefined') {
    // For client-side, we rely on the variable being set at build time
    // This is a workaround for accessing env vars in client components
    return process.env[key];
  }
  return null;
}

// Default token address
export const DEFAULT_TOKEN_ADDRESS = process.env.NEXT_PUBLIC_ERC20_TOKEN_ADDRESS || '';