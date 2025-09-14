// Function to handle BigInt serialization and other special types
export const jsonReplacer = (key, value) => {
  // Handle BigInt
  if (typeof value === 'bigint') {
    return value.toString();
  }
  
  // Handle BigNumber from ethers
  if (value && typeof value === 'object' && value._isBigNumber) {
    return value.toString();
  }
  
  return value;
};