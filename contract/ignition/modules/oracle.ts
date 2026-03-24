import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("OracleModule", (m) => {
  const myToken = m.contract("Oracle");
  return { myToken };
});
// npx hardhat ignition deploy ignition/modules/oracle.ts --network sepolia