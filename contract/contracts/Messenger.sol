// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Messenger {
    // 事件定义 - 这是The Graph将要索引的数据
    event MessagePosted(
        address indexed sender,
        uint256 indexed messageId,
        string content,
        uint256 timestamp,
        uint256 tipAmount
    );
    
    event MessageTipped(
        uint256 indexed messageId,
        address indexed tipper,
        uint256 amount,
        uint256 newTotalTips
    );

    struct Message {
        uint256 id;
        address sender;
        string content;
        uint256 timestamp;
        uint256 totalTips;
        bool exists;
    }

    uint256 public nextMessageId;
    mapping(uint256 => Message) public messages;
    
    // 发布留言
    function postMessage(string memory _content) public {
        uint256 messageId = nextMessageId++;
        
        messages[messageId] = Message({
            id: messageId,
            sender: msg.sender,
            content: _content,
            timestamp: block.timestamp,
            totalTips: 0,
            exists: true
        });
        
        emit MessagePosted(
            msg.sender,
            messageId,
            _content,
            block.timestamp,
            0
        );
    }
    
    // 给留言打赏
    function tipMessage(uint256 _messageId) public payable {
        require(messages[_messageId].exists, "Message does not exist");
        require(msg.value > 0, "Tip must be greater than 0");
        
        messages[_messageId].totalTips += msg.value;
        
        emit MessageTipped(
            _messageId,
            msg.sender,
            msg.value,
            messages[_messageId].totalTips
        );
    }
    
    // 获取留言数量
    function getMessageCount() public view returns (uint256) {
        return nextMessageId;
    }
}