import { buildModule } from '@nomicfoundation/hardhat-ignition/modules';

// 将初始化参数定义为模块的常量，便于管理和复用
const INITIAL_OWNER = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"; // Hardhat 默认的第一个测试账户
const GUARDIANS = [
  "0x70997970c51812dc3a010c7d01b50e0d17dc79c8", // 第二个测试账户
  "0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc", // 第三个测试账户
  "0x90f79bf6eb2c4f870365e785982e1f101e93b906"  // 第四个测试账户
];
const RECOVERY_THRESHOLD = 2; // 需要至少2位守护者确认才能恢复
const ENTRY_POINT_ADDRESS = "0x15d34aaf54267db7d7c367839aaf71a00a2c6a65"; // localhost 测试网 EntryPoint v0.6

module.exports = buildModule("SocialRecoveryAccountModule", (m) => {
  // 1. 从环境变量或配置中获取部署者账户
  // 在 hardhat.config.js 中配置的网络账户将自动用于签署部署交易
  const deployer = m.getAccount(0);

  // 2. 部署 SocialRecoveryAccount 合约实例
  //    - 将 EntryPoint 地址作为构造参数传入
  const socialRecoveryAccount = m.contract(
    "SocialRecoveryAccount",       // 合约名称（与 Solidity 文件中的合约名一致）
    [ENTRY_POINT_ADDRESS],         // 构造函数参数数组
    {                              // 可选部署配置
      from: deployer,
    }
  );

  // 3. 关键步骤：在部署后立即调用 initialize 函数
  //    - 这通常需要在同一个部署事务或紧随其后的一个事务中完成
  //    - 以确保账户在创建后即处于正确的初始状态
  const initTx = m.call(socialRecoveryAccount, "initialize", [
    INITIAL_OWNER,
    GUARDIANS,
    RECOVERY_THRESHOLD
  ], {
    from: deployer,
    // 确保仅在合约部署成功后执行初始化
    after: [socialRecoveryAccount]
  });

  // 4. （可选）添加事件监听或断言，验证初始化是否成功
  //    例如，验证所有者和阈值是否已正确设置
  m.call(socialRecoveryAccount, "owner", [], {
    id: "verifyOwner",
    after: [initTx],
    // 这只是演示，实际验证逻辑可能需要更复杂的处理
  });

  // 5. 返回部署的合约实例，以便在其他模块中使用
  return { socialRecoveryAccount };
});