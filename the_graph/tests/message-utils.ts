import { newMockEvent } from "matchstick-as"
import { ethereum, Address } from "@graphprotocol/graph-ts"
import { MessageSet } from "../generated/Message/Message"

export function createMessageSetEvent(
  from: Address,
  message: string
): MessageSet {
  let messageSetEvent = changetype<MessageSet>(newMockEvent())

  messageSetEvent.parameters = new Array()

  messageSetEvent.parameters.push(
    new ethereum.EventParam("from", ethereum.Value.fromAddress(from))
  )
  messageSetEvent.parameters.push(
    new ethereum.EventParam("message", ethereum.Value.fromString(message))
  )

  return messageSetEvent
}
