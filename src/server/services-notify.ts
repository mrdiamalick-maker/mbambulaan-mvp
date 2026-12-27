import "server-only";

import { type ServiceOrder, type ServiceStatus, serviceMessage } from "@/domain/services";
import { dispatch, getState } from "@/server/repository";

// Le demandeur d'un service est prévenu sur WhatsApp quand son numéro est
// connu de Mbàmbulaan (même conversation que ses signalements).
export async function notifyServicePhone(order: ServiceOrder, to: ServiceStatus, note?: string): Promise<boolean> {
  const digits = order.phone.replace(/\D/g, "");
  if (digits.length < 8) return false;
  const state = await getState();
  const conversation = state.conversations.find((c) => c.channel === "whatsapp" && !c.optedOut && (c.channelAddress === digits || c.channelAddress.endsWith(digits.slice(-9))));
  if (!conversation) return false;
  await dispatch(
    { type: "send_channel_message", channel: "whatsapp", channelAddress: conversation.channelAddress, body: serviceMessage(order, to, note), sentAt: new Date().toISOString() },
    `service:${order.id}:${to}:${order.history.length}`
  );
  return true;
}
