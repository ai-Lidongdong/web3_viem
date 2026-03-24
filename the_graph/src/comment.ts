import {
  CommentPosted as CommentPostedEvent
} from "../generated/Comment/Comment"
import { Comment } from "../generated/schema";

// 处理MessagePosted事件
export function handleCommentPosted(event: CommentPostedEvent): void {
  // 1. 更新或创建全局统计

  // 2. 为这条消息创建唯一ID（直接使用合约的messageId转换）
  let textId = "message-" + event.params.textId.toString()
  
  // 3. 检查该ID的消息是否已经存在（理论上不应该，除非事件重复处理）
  let comment = Comment.load(textId)
  if (comment != null) {
    // 如果已经存在，可以选择跳过或更新，这里我们直接返回避免重复创建
    return
  }

  // 4. 创建新的Message实体
  comment = new Comment(textId)
  comment.textId = event.params.textId
  comment.text = event.params.text
  comment.blockNumber = event.block.number
  comment.transactionHash = event.transaction.hash
  comment.save()

  // 5. 更新全局统计（这里需要更严谨的唯一发送者统计，但先简化）

}