import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("FeedsModule", (m) => {
  const myToken = m.contract("Feeds");
  return { myToken };
});

// npx hardhat ignition deploy ignition/modules/feeds.ts --network sepolia