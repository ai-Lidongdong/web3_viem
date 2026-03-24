import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("CommentModule", (m) => {
  const counter = m.contract("Comment", []);
  return { counter };
});
 