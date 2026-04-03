import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'http';
import type { MessageParam } from '@anthropic-ai/sdk/resources/messages';
import { handleChat } from './chatHandler';

type IncomingMessage = {
  type: 'message';
  content: string;
};

export function attachWsServer(server: Server): void {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws: WebSocket) => {
    console.log('[WS] Client connected');

    // Per-connection conversation history for multi-turn support
    const history: MessageParam[] = [];

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as IncomingMessage;

        if (msg.type === 'message' && msg.content.trim()) {
          history.push({ role: 'user', content: msg.content });
          handleChat(ws, history).catch((err) => {
            console.error('[WS] Unhandled chat error:', err);
          });
        }
      } catch {
        ws.send(JSON.stringify({ type: 'error', content: 'Invalid message format' }));
      }
    });

    ws.on('close', () => console.log('[WS] Client disconnected'));
    ws.on('error', (err) => console.error('[WS] Error:', err));
  });

  console.log('[WS] WebSocket server attached');
}
