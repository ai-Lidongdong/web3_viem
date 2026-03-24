import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("FeedsDataModule", (m) => {
  const myToken = m.contract("FeedsData");
  return { myToken };
});

// npx hardhat ignition deploy ignition/modules/feedsData.ts --network sepolia