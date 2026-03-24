// scripts/testUserOpLatest.ts
import { createKernelAccount, createKernelAccountClient } from "@zerodev/sdk";
import { privateKeyToAccount } from "viem/accounts";
import { http, createPublicClient, parseEther } from "viem";
import { hardhat } from "viem/chains";

// 配置 - 请根据你的实际情况修改
const ENTRYPOINT_ADDRESS = "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789"; // 你部署的地址
const BUNDLER_RPC_URL = "http://localhost:4337";
const ETH_RPC_URL = "http://localhost:8545";
const DEPLOYER_PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

async function main() {
  console.log("🧪 使用最新的 ZeroDev v3 API 测试...\n");

  // 1. 创建基础客户端
  const publicClient = createPublicClient({
    chain: hardhat,
    transport: http(ETH_RPC_URL),
  });

  // 2. 准备账户
  const deployerAccount = privateKeyToAccount(DEPLOYER_PRIVATE_KEY);

  // 3. ✅ 最新创建智能账户方式（关键变化！）
  console.log("1. 创建智能账户...");
  const account = await createKernelAccount({
    // 项目ID（本地开发可随意填写，但必须提供）
    projectId: "LOCAL_DEV_PROJECT_ID",
    // 使用 EOA 私钥直接作为验证器
    owner: deployerAccount,
    // EntryPoint 配置
    entryPoint: {
      address: ENTRYPOINT_ADDRESS,
      // version 字段在某些版本中已不再需要
    },
    // 使用本地 RPC
    rpcUrl: ETH_RPC_URL,
  });

  const smartAccountAddress = account.address;
  console.log("   智能账户地址:", smartAccountAddress);

  // 4. 检查并充值
  const balance = await publicClient.getBalance({
    address: smartAccountAddress
  });
  console.log("   账户余额:", parseEther(balance.toString()), "ETH");

  if (balance < parseEther("0.01")) {
    console.log("   ⚠️  余额较低，正在从部署者账户转账 0.1 ETH...");
    const walletClient = createPublicClient({
      chain: hardhat,
      transport: http(ETH_RPC_URL),
    }).extend(() => ({ account: deployerAccount }));

    const txHash = await walletClient.sendTransaction({
      to: smartAccountAddress,
      value: parseEther("0.1"),
    });
    await publicClient.waitForTransactionReceipt({ hash: txHash });
    console.log("   ✅ 充值完成");
  }

  // 5. ✅ 最新创建客户端方式
  console.log("\n2. 创建内核账户客户端...");
  const kernelClient = createKernelAccountClient({
    account,
    chain: hardhat,
    // 最新版本可能需要这样指定 bundler
    transport: http(BUNDLER_RPC_URL),
    // 或使用 bundlerTransport（取决于版本）
    // bundlerTransport: http(BUNDLER_RPC_URL),
  });

  // 6. 发送交易
  console.log("\n3. 发送 0 ETH 转账交易...");
  const recipient = deployerAccount.address;

  try {
    // ✅ 最新发送交易方式
    const userOpHash = await kernelClient.sendTransaction({
      to: recipient,
      value: 0n, // 0 ETH
      data: "0x",
    });

    console.log("   ✅ UserOperation 发送成功！");
    console.log("   📋 UserOp Hash:", userOpHash);
    console.log("\n🎉 测试完成！UserOperation 已提交到 Bundler。");

    // 7. 提供验证命令
    console.log("\n" + "=".repeat(60));
    console.log("🔍 验证命令:");
    console.log("=".repeat(60));
    console.log(`1. 查看 Bundler 日志:`);
    console.log(`   docker logs -f stackup-bundler`);
    console.log(`\n2. 检查交易状态（使用 foundry 的 cast）:`);
    console.log(`   cast receipt ${userOpHash} --rpc-url ${ETH_RPC_URL}`);
    console.log(`\n3. 在 Hardhat 节点终端查看交易详情`);

  } catch (error: any) {
    console.error("\n❌ 交易发送失败:");
    console.error("   错误信息:", error.message);

    // 提供详细的调试步骤
    console.error("\n" + "=".repeat(60));
    console.error("🔧 系统调试检查清单:");
    console.error("=".repeat(60));
    console.error("1. ✅ 检查 Hardhat 节点:");
    console.error(`   curl -s ${ETH_RPC_URL} -X POST -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","method":"eth_chainId","id":1}'`);

    console.error("\n2. ✅ 检查 Bundler 状态:");
    console.error(`   curl -s ${BUNDLER_RPC_URL}/health`);

    console.error("\n3. ✅ 检查 EntryPoint 一致性:");
    console.error(`   Bundler 配置地址: ${ENTRYPOINT_ADDRESS}`);
    console.error(`   代码使用地址: ${ENTRYPOINT_ADDRESS}`);
    console.error(`   验证: curl -s ${BUNDLER_RPC_URL} -X POST -H "Content-Type: application/json" -d '{\"jsonrpc\":\"2.0\",\"method\":\"eth_supportedEntryPoints\",\"params\":[],\"id\":1}'`);

    console.error("\n4. ✅ 检查账户余额:");
    console.error(`   智能账户 ${smartAccountAddress} 余额: ${parseEther(balance.toString())} ETH`);

    console.error("\n5. ✅ 查看详细错误:");
    if (error.details) console.error("   错误详情:", error.details);
    if (error.cause) console.error("   根本原因:", error.cause);
  }
}

main().catch((error) => {
  console.error("脚本执行失败:", error);
  process.exit(1);
});