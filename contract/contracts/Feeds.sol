// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {
    AggregatorV3Interface
} from "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

/**
 * THIS IS AN EXAMPLE CONTRACT THAT USES HARDCODED
 * VALUES FOR CLARITY.
 * THIS IS AN EXAMPLE CONTRACT THAT USES UN-AUDITED CODE.
 * DO NOT USE THIS CODE IN PRODUCTION.
 */

/**
 * If you are reading data feeds on L2 networks, you must
 * check the latest answer from the L2 Sequencer Uptime
 * Feed to ensure that the data is accurate in the event
 * of an L2 sequencer outage. See the
 * https://docs.chain.link/data-feeds/l2-sequencer-feeds
 * page for details.
 */
contract Feeds {
    //   AggregatorV3Interface internal dataFeed;
    mapping(address => AggregatorV3Interface) public dataFeeds;
    /**
     * Returns the latest answer.
     */

    function setChainlinkDataFeedAggregator(address aggreatorAddress) public {
        dataFeeds[aggreatorAddress] = AggregatorV3Interface(aggreatorAddress);
    }
    function getChainlinkDataFeedLatestAnswer(
        address aggreatorAddress
    ) public returns (int256) {
        // prettier-ignore
        (
    //   int256 roundId,
      ,
      int256 answer,
      /*uint256 startedAt*/
      ,
      /*uint256 updatedAt*/
      ,
    //   uint80 answeredInRound
    ) = dataFeeds[aggreatorAddress].latestRoundData();
        return answer;
    }
}
