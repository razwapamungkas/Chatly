import Pusher from 'pusher-js';
import { GuestSession } from '@/types/chat';
import { getApiBaseUrl } from './api';

export function createPusherClient(session: GuestSession): Pusher | null {
  const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
  const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

  if (!key || !cluster) {
    return null;
  }

  return new Pusher(key, {
    cluster,
    forceTLS: true,
    channelAuthorization: {
      endpoint: `${getApiBaseUrl()}/api/pusher/auth`,
      transport: 'ajax',
      params: {
        guestId: session.guestId,
        displayName: session.displayName,
        avatarColor: session.avatarColor,
      },
    },
  });
}
