import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("MessengerModule", (m) => {
  const counter = m.contract("Messenger", []);
  return { counter };
});
 