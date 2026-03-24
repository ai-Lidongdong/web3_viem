// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Comment {
    // 事件定义 - 这是The Graph将要索引的数据
    event CommentPosted(
        uint256 indexed textId,
        string text
    );
    
    struct Comments {
        uint256 id;
        string text;
    }

    uint256 public nextTextId;
    mapping(uint256 => Comments) public comments;
    
    // 发布留言
    function postMessage(string memory _content) public {
        
        uint256 id = nextTextId++;
        comments[id] = Comments({
            id: id,
            text: _content
        });
        emit CommentPosted(
            id,
            _content
        );
    }
}