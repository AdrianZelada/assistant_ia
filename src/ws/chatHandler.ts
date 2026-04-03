import Anthropic from '@anthropic-ai/sdk';
import type { WebSocket } from 'ws';
import type {
  MessageParam,
  ToolUseBlock,
  TextBlock,
} from '@anthropic-ai/sdk/resources/messages';
import { tools } from './tools';
import { executeTool } from './toolExecutor';
import type { ProductFilter } from './tools';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are an assistant specializing in consulting and analyzing the company's product catalog.

You have access to two tools:
- get_products: returns all products without filters
- filter_products: filters products by field using typed operators according to the data type

When a user requests to view products, always use the tools to obtain real-time data.
Always respond in the language of the user's message. Be concise and helpful.

Available fields:
- name (text): product name
- sku (text): unique product code
- category (text): product category (Electronics, Clothing, Home, Sports, Toys, Food, Tools, Books, Beauty, Automotive)
- last_update (date, format YYYY-MM-DD): date of last update
- stock (number): quantity available in inventory`;

function sendWs(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

export async function handleChat(
  ws: WebSocket,
  history: MessageParam[],
): Promise<void> {
  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools,
      messages: history,
    });
    console.log('[Chat] Response:', JSON.stringify(response, null, 2));

    // Handle tool use — may require multiple rounds
    if (response.stop_reason === 'tool_use') {
      const assistantMessage: MessageParam = {
        role: 'assistant',
        content: response.content,
      };
      history.push(assistantMessage);

      const toolResults: MessageParam['content'] = [];

      for (const block of response.content) {
        if (block.type !== 'tool_use') continue;

        const toolBlock = block as ToolUseBlock;
        const toolInput = toolBlock.input as Record<string, unknown>;

        // Determine filters to send to frontend
        const filters: ProductFilter[] =
          toolBlock.name === 'filter_products'
            ? ((toolInput.filters ?? []) as ProductFilter[])
            : [];

        // Notify frontend of tool invocation so it can update DataTables
        sendWs(ws, {
          type: 'tool_use',
          tool: toolBlock.name,
          filters,
        });

        // Execute tool against the database
        let result: unknown;
        try {
          result = executeTool(toolBlock.name, toolInput);
        } catch (err) {
          result = { error: String(err) };
        }

        toolResults.push({
          type: 'tool_result',
          tool_use_id: toolBlock.id,
          content: JSON.stringify(result),
        });
      }

      history.push({ role: 'user', content: toolResults });

      // Recurse to get the final text response
      await handleChat(ws, history);
      return;
    }

    // Final text response
    const textBlock = response.content.find((b) => b.type === 'text') as TextBlock | undefined;
    const text = textBlock?.text ?? 'No pude generar una respuesta.';

    history.push({ role: 'assistant', content: text });

    sendWs(ws, { type: 'response', content: text });
  } catch (err) {
    console.error('[Chat] Error:', err);
    sendWs(ws, {
      type: 'error',
      content: 'Error al procesar tu consulta. Verifica que la API key de Anthropic esté configurada.',
    });
  }
}
