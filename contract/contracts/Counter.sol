// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

contract Counter {
  uint public x;
  uint public count;

  event Increment(uint by);
  event CountEvent(uint count);

  function inc() public {
    x++;
    emit Increment(1);
  }

  function onCount(uint num) public {
    require(num > 0, "num invilid");
    count += num;
    emit CountEvent(count);
  }

  function incBy(uint by) public {
    require(by > 0, "incBy: increment should be positive");
    x += by;
    emit Increment(by);
  }
}
