// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

/**
 * 完善版社交恢复账户合约
 */
contract SocialRecoveryAccount {
    using ECDSA for bytes32;
    uint8 private constant OP_INITIATE_RECOVERY = 1;
    // 账户状态
    address public owner;   // 当前合约的owner，即 AA 账户的归属者
    address[] public guardians; // 当前合约账户的守护者列表
    uint256 public recoveryThreshold;   // 当需要恢复合约的owner时，需要提供签名的守护者数量
    
    // 恢复流程状态
    bool public isRecoveryMode; // 是否正处于恢复账户当中
    address public pendingNewOwner; // 正在恢复流程中，需要新设置的owner
    mapping(address => bool) public guardianConfirmations;  // 缓存守护者对需要恢复的签名状态，是否确认恢复
    uint256 public currentConfirmations;    // 当前已经确认的守护者数量
    
    // EntryPoint合约地址（ERC-4337标准）
    address public immutable entryPoint;    //EntryPoint合约的地址
    
    // 事件
    event OwnerChanged(address indexed oldOwner, address indexed newOwner); // 流程恢复完成后触发，参数：（合约的老owner, 合约的新owner）
    event RecoveryInitiated(address indexed initiator, address indexed newOwner); // 刚开始启动账户恢复流程时触发，参数：（启动恢复的调用者，调用者传入需要改的新owner）
    event RecoveryConfirmed(address indexed guardian, address indexed newOwner); // 守护者调用后触发，参数：（守护者地址， 当前恢复流程中需要新设置的owner(这个由之前启动恢复时传入的)）
    event RecoveryCompleted(address indexed newOwner); // 流程恢复完成后触发，参数：（合约的新owner）
    event RecoveryCancelled(); // 取消恢复流程时触发
    
    // 仅EntryPoint可调用修饰器
    modifier onlyEntryPoint() {
        require(msg.sender == entryPoint, "Only EntryPoint can call");
        _;
    }
    
    constructor(address _entryPoint) {
        entryPoint = _entryPoint;
    }
    
    /**
     * 初始化账户（由账户工厂调用）
     */
    function initialize(
        address _owner,
        address[] memory _guardians, // 守护者账户列表
        uint256 _threshold // 当需要恢复账户时，需要守护者账户签名的个数
    ) external {
        require(owner == address(0), "Already initialized");
        require(_threshold > 0 && _threshold <= _guardians.length, "Invalid threshold");
        
        owner = _owner;
        guardians = _guardians;
        recoveryThreshold = _threshold;
    }
    
    /**
     * 验证用户操作（ERC-4337标准接口）
     */
    function validateUserOp(
        bytes calldata userOpData,
        bytes32 userOpHash,
        uint256
    ) external view onlyEntryPoint returns (uint256) {
        // 简化签名验证：实际使用应实现完整的签名方案
        require(!isRecoveryMode, "Account in recovery mode");
        
        // 这里应该实现完整的签名验证逻辑
        // 为简化，我们假设签名有效
        return 0; // 返回0表示验证成功
    }
    
    /**
     * 执行用户操作（ERC-4337标准接口）
     */
function executeUserOp(
    bytes calldata userOpData,
    bytes32,
    address payable,
    uint256
) external onlyEntryPoint {
    // 解码：这里我们期望 userOpData 直接编码了我们的内部命令和参数
    // 结构：操作码 (uint8) + 参数（根据操作码ABI编码）
    require(userOpData.length >= 1, "No operation specified");
    
    uint8 opcode = uint8(userOpData[0]); // 读取第一个字节作为操作码
    
    if (opcode == OP_INITIATE_RECOVERY) {
        address newOwner = abi.decode(userOpData[1:], (address));
        _initiateRecovery(newOwner);
    } 
    // else if (opcode == OP_SCHEDULE_PAYMENT) { ... }
    else {
        // 如果不是内部操作，则认为是普通的外部调用
        // 此时 userOpData 应该是完整的、编码好的对目标合约的调用
        (address target, uint256 value, bytes memory data) = 
            abi.decode(userOpData, (address, uint256, bytes));
        require(target != address(0), "Invalid target");
        (bool success, ) = target.call{value: value}(data);
        require(success, "Call failed");
    }
}
    
    /**
     * 初始化恢复流程（编码为UserOperation的一部分）
     */
    function _initiateRecovery(address newOwner) internal {
        require(!isRecoveryMode, "Already in recovery mode");
        require(newOwner != address(0), "Invalid new owner");
        
        isRecoveryMode = true;
        pendingNewOwner = newOwner;
        currentConfirmations = 0;
        
        // 重置所有守护者确认状态
        for (uint i = 0; i < guardians.length; i++) {
            guardianConfirmations[guardians[i]] = false;
        }
        
        emit RecoveryInitiated(msg.sender, newOwner);
    }
    
    /**
     * 守护者确认恢复（可直接调用，无需通过UserOperation）
     */
    function confirmRecovery(bytes memory signature) external {
        require(isRecoveryMode, "Not in recovery mode");
        require(pendingNewOwner != address(0), "No pending recovery");
        
        // 验证调用者是否为守护者
        bool isGuardian = false;
        for (uint i = 0; i < guardians.length; i++) {
            if (guardians[i] == msg.sender) {
                isGuardian = true;
                break;
            }
        }
        require(isGuardian, "Not a guardian");
        require(!guardianConfirmations[msg.sender], "Already confirmed");
        
        // 验证守护者签名（对新所有者的确认）
        bytes32 messageHash = keccak256(
            abi.encodePacked(
                "\x19Ethereum Signed Message:\n32",
                keccak256(abi.encodePacked(pendingNewOwner, address(this), "recovery"))
            )
        );
        
        address signer = messageHash.recover(signature);
        require(signer == msg.sender, "Invalid signature");
        
        // 记录确认
        guardianConfirmations[msg.sender] = true;
        currentConfirmations++;
        
        emit RecoveryConfirmed(msg.sender, pendingNewOwner);
        
        // 检查是否达到阈值
        if (currentConfirmations >= recoveryThreshold) {
            _completeRecovery();
        }
    }
    
    /**
     * 完成恢复流程
     */
    function _completeRecovery() internal {
        address oldOwner = owner;
        owner = pendingNewOwner;
        
        // 重置恢复状态
        isRecoveryMode = false;
        pendingNewOwner = address(0);
        currentConfirmations = 0;
        
        emit OwnerChanged(oldOwner, owner);
        emit RecoveryCompleted(owner);
    }
    
    /**
     * 取消恢复流程（仅所有者可调用）
     */
    function cancelRecovery() external {
        require(msg.sender == owner, "Only owner can cancel");
        require(isRecoveryMode, "Not in recovery mode");
        
        isRecoveryMode = false;
        pendingNewOwner = address(0);
        currentConfirmations = 0;
        
        emit RecoveryCancelled();
    }
    
    /**
     * 获取恢复状态信息
     */
    function getRecoveryStatus() external view returns (
        bool inRecovery,
        address newOwner,
        uint256 confirmations,
        uint256 threshold,
        address[] memory confirmedGuardians
    ) {
        // 收集已确认的守护者
        address[] memory confirmed = new address[](currentConfirmations);
        uint256 index = 0;
        
        for (uint i = 0; i < guardians.length; i++) {
            if (guardianConfirmations[guardians[i]]) {
                confirmed[index] = guardians[i];
                index++;
            }
        }
        
        return (
            isRecoveryMode,
            pendingNewOwner,
            currentConfirmations,
            recoveryThreshold,
            confirmed
        );
    }
    
    receive() external payable {}
}