import {
  MessagePosted as MessagePostedEvent,
  MessageTipped as MessageTippedEvent
} from "../generated/Messenger/Messenger"
import { Message, Tip, Stats } from "../generated/schema"
import { store, BigInt, Bytes, log } from '@graphprotocol/graph-ts'

// 全局统计ID
const STATS_ID = "global-stats";

// 处理MessagePosted事件
export function handleMessagePosted(event: MessagePostedEvent): void {
  // 1. 更新或创建全局统计
  log.info('[处理新消息] 消息ID: {}， 发送者: {}', [event.params.messageId.toString(), event.params.sender.toHexString()])
  let stats = Stats.load(STATS_ID)
  if (!stats) {
    stats = new Stats(STATS_ID)
    stats.totalMessages = BigInt.fromI32(0)
    stats.totalTips = BigInt.fromI32(0)
    stats.uniqueSenders = BigInt.fromI32(0)
  }

  // 2. 为这条消息创建唯一ID（直接使用合约的messageId转换）
  let messageId = "message-" + event.params.messageId.toString()
  
  // 3. 检查该ID的消息是否已经存在（理论上不应该，除非事件重复处理）
  let message = Message.load(messageId)
  if (message != null) {
    // 如果已经存在，可以选择跳过或更新，这里我们直接返回避免重复创建
    return
  }

  // 4. 创建新的Message实体
  message = new Message(messageId)
  message.messageId = event.params.messageId
  message.sender = event.params.sender
  message.content = event.params.content
  message.timestamp = event.params.timestamp // 注意：这里使用事件中的timestamp，而非区块时间
  message.totalTips = event.params.tipAmount
  message.blockNumber = event.block.number
  message.transactionHash = event.transaction.hash
  message.save()

  // 5. 更新全局统计（这里需要更严谨的唯一发送者统计，但先简化）
  // 注意：当前逻辑无法准确统计uniqueSenders，需要额外存储和检查。
  // 暂时先只累加总数
  stats.totalMessages = stats.totalMessages.plus(BigInt.fromI32(1))
  stats.save()
}

// 处理MessageTipped事件
export function handleMessageTipped(event: MessageTippedEvent): void {
  let messageId = "message-" + event.params.messageId.toString()
  let message = Message.load(messageId)
  
  if (message) {
    // 更新留言的总打赏金额
    message.totalTips = event.params.newTotalTips
    message.save()
    
    // 创建Tip实体
    let tipId = "tip-" + event.transaction.hash.toHex() + "-" + event.logIndex.toString()
    let tip = new Tip(tipId)
    
    tip.message = messageId
    tip.tipper = event.params.tipper
    tip.amount = event.params.amount
    tip.timestamp = event.block.timestamp
    tip.transactionHash = event.transaction.hash
    
    tip.save()
    
    // 更新全局统计
    let stats = Stats.load(STATS_ID)
    if (stats) {
      stats.totalTips = stats.totalTips.plus(event.params.amount)
      stats.save()
    }
  }
}