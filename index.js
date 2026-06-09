// REVISION TIME
import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function main() {
  const chatCompletion = await getGroqChatCompletion()
  // Print the completion returned by the LLM.
  console.log(chatCompletion.choices[0]?.message?.content || '')
}

export async function getGroqChatCompletion() {
  return groq.chat.completions.create({
    model: 'openai/gpt-oss-20b',
    temperature: 0,
    messages: [
      {
        role: 'system',
        content: `You are a smart personal assistant who answers the asked questions.
        You have access to the following tools:
        1. webSearch({query}:{query:string}) // Search the latest information and realtime data on the internet.`
      },
      {
        role: 'user',
        content: 'What is the current weather like in Delhi?'
        // 'When was iphone 16 launched?'
      }
    ],
    tools: [
      {
        type: 'function',
        function: {
          name: 'webSearch',
          description: 'Search the latest information and realtime data on the internet.',
          parameters: {
            // JSON Schema object
            type: 'object',
            properties: {
              query: {
                type: 'string',
                description: 'The search query to perform the search on.'
              }
            },
            required: ['query']
          }
        }
      }
    ],
    tool_choice: 'auto'
  })
}

main()

/** Tools to be used in our project — functions that LLM will call whenever LLM needs to perform the tasks it has no knowledge about, like realtime data or information after knowledge cut-off */

function webSearch({ query }) {
  // We'll use Tavily to make web search
  return 'iphone 16 was launched in September 20, 2024'
}
