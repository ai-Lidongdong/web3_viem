// scripts/deployFromPackage.mjs (注意使用 .mjs 扩展名，或确保 package.json 中设置了 "type": "module")
import { createWalletClient, createPublicClient, http, formatEther } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { hardhat } from 'viem/chains';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

// 获取 __dirname 和 __filename (ES Module 标准方式)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 创建 require 函数用于解析模块路径 (ES Module 中使用 createRequire)
const require = createRequire(import.meta.url);

async function main() {
  console.log('🚀 直接从 @account-abstraction/contracts 包部署 EntryPoint (ES Module 版本)...');

  // ==================== 1. 配置账户与客户端 ====================
  // 使用 Hardhat 本地节点的第一个测试账户私钥
  const DEPLOYER_PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
  const RPC_URL = 'http://localhost:8545';

  const account = privateKeyToAccount(DEPLOYER_PRIVATE_KEY);
  const publicClient = createPublicClient({
    chain: hardhat,
    transport: http(RPC_URL),
  });
  const walletClient = createWalletClient({
    chain: hardhat,
    transport: http(RPC_URL),
    account,
  });

  console.log(`部署账户: ${account.address}`);
  const balance = await publicClient.getBalance({ address: account.address });
  console.log(`账户余额: ${formatEther(balance)} ETH\n`);

  // ==================== 2. 读取包内的预编译Artifact (核心步骤) ====================
  console.log('📦 正在读取 NPM 包内的合约编译文件...');
  try {
    // 方法1：使用 createRequire 解析包内路径 (推荐，最可靠)
    const packageArtifactPath = require.resolve(
      '@account-abstraction/contracts/artifacts/EntryPoint.json'
    );
    console.log(`✅ 找到包内Artifact: ${packageArtifactPath}`);

    // 方法2：使用 URL 解析 (备选方案)
    // const packageArtifactUrl = new URL(
    //   '../../node_modules/@account-abstraction/contracts/artifacts/contracts/src/EntryPoint.sol/EntryPoint.json',
    //   import.meta.url
    // );
    // const packageArtifactPath = fileURLToPath(packageArtifactUrl);

    const artifactContent = fs.readFileSync(packageArtifactPath, 'utf8');
    const artifact = JSON.parse(artifactContent);

    // 从artifact中提取 bytecode 和 abi
    // 注意：预编译的artifact中，字节码可能在 `bytecode` 或 `deployedBytecode` 字段
    let finalBytecode;
    if (artifact.bytecode && artifact.bytecode !== '0x') {
      finalBytecode = artifact.bytecode;
    } else if (artifact.deployedBytecode && artifact.deployedBytecode !== '0x') {
      console.log('ℹ️  使用 deployedBytecode 进行部署...');
      finalBytecode = artifact.deployedBytecode;
    } else {
      throw new Error('Artifact 中未找到有效的字节码。');
    }

    const abi = artifact.abi;
    console.log(`字节码长度: ${finalBytecode.length}`);

    // ==================== 3. 发送部署交易 ====================
    console.log('\n📤 发送部署交易...');
    const hash = await walletClient.deployContract({
      abi,
      bytecode: finalBytecode,
      args: [], // EntryPoint 构造函数通常无参数
    });
    console.log(`交易哈希: ${hash}`);

    // ==================== 4. 等待交易确认并获取地址 ====================
    console.log('⏳ 等待交易确认（本地网络通常很快）...');
    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    if (!receipt.contractAddress) {
      throw new Error('部署交易成功，但未返回合约地址。');
    }

    const entryPointAddress = receipt.contractAddress;
    console.log('\n' + '='.repeat(60));
    console.log('✅ ENTRYPOINT 合约部署成功！');
    console.log('='.repeat(60));
    console.log(`📋 合约地址: ${entryPointAddress}`);
    console.log(`📦 来源: @account-abstraction/contracts 包内预编译版本`);

    // ==================== 5. 验证部署 ====================
    const code = await publicClient.getBytecode({ address: entryPointAddress });
    console.log(`🔍 链上验证: 合约代码长度 ${code?.length || 0} (大于0即成功)`);

    // ==================== 6. 生成后续步骤指南 ====================
    console.log('\n' + '='.repeat(60));
    console.log('🔥 立即执行以下步骤以完成配置 🔥');
    console.log('='.repeat(60));

    console.log(`\n1. 【重启Bundler】使用新地址：`);
    console.log(`docker run -d --name stackup-bundler -p 4337:4337 \\`);
    console.log(`  -e ERC4337_BUNDLER_ETH_CLIENT_URL=http://host.docker.internal:8545 \\`);
    console.log(`  -e ERC4337_BUNDLER_PRIVATE_KEY=ac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \\`);
    console.log(`  -e ERC4337_BUNDLER_BENEFICIARY=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 \\`);
    console.log(`  -e ERC4337_BUNDLER_ENTRY_POINT=${entryPointAddress} \\`);
    console.log(`  stackupwallet/stackup-bundler:latest`);

    console.log(`\n2. 【更新前端/API配置】：`);
    console.log(`// 在你的 .env.local 或配置文件中`);
    console.log(`NEXT_PUBLIC_ENTRYPOINT_ADDRESS="${entryPointAddress}"`);

    console.log(`\n3. 【验证一致性】（等待Bundler启动后执行）：`);
    console.log(`curl -s -X POST http://localhost:4337 \\`);
    console.log(`  -H "Content-Type: application/json" \\`);
    console.log(`  --data '{"jsonrpc":"2.0","method":"eth_supportedEntryPoints","params":[],"id":1}'`);
    console.log(`# 预期返回: {"jsonrpc":"2.0","result":["${entryPointAddress}"],...}`);

    console.log(`\n4. 【可选】验证合约版本：`);
    console.log(`cast call ${entryPointAddress} "version()" --rpc-url http://localhost:8545`);

  } catch (error) {
    console.error('\n❌ 部署过程中发生错误:');
    
    if (error.code === 'MODULE_NOT_FOUND') {
      console.error(`未找到 @account-abstraction/contracts 包。`);
      console.error(`请确保已安装：npm install @account-abstraction/contracts`);
    } else if (error.message.includes('ENOENT') || error.message.includes('Cannot find module')) {
      console.error(`在包内未找到预期的Artifact文件。`);
      console.error(`包结构可能已更新，请检查实际路径。`);
      
      // 调试提示：列出可能的路径
      console.error(`\n🔍 手动检查包结构：`);
      console.error(`ls -la node_modules/@account-abstraction/contracts/`);
      console.error(`find node_modules/@account-abstraction/contracts -name "*.json" | grep -i entrypoint`);
      
      // 尝试查找其他可能路径
      const possiblePaths = [
        'artifacts/contracts/src/EntryPoint.sol/EntryPoint.json',
        'artifacts/EntryPoint.json',
        'src/EntryPoint.sol/EntryPoint.json',
        'artifacts/EntryPoint.json'
      ];
      
      console.error(`\n📁 尝试查找其他可能位置：`);
      for (const relPath of possiblePaths) {
        const fullPath = path.join(process.cwd(), 'node_modules/@account-abstraction/contracts', relPath);
        if (fs.existsSync(fullPath)) {
          console.error(`✅ 找到备选路径: ${relPath}`);
        }
      }
    } else {
      console.error(error.message);
    }
    
    process.exit(1);
  }
}

// 执行主函数
main().catch((error) => {
  console.error('脚本执行失败:', error);
  process.exit(1);
});