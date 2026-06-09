// REVISION TIME
import Groq from 'groq-sdk'
import { tavily } from '@tavily/core'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY })

export async function main() {
  const chatCompletion = await getGroqChatCompletion()
  // Print the completion returned by the LLM.
  // console.log(JSON.stringify(chatCompletion.choices[0]?.message, null, 2))

  /** --- Checking if tool_calls have stopped! --- */

  const toolCalls = chatCompletion.choices[0]?.message?.tool_calls

  if (!toolCalls) {
    // console.log(`Assistant: ${chatCompletion?.choices[0]?.message?.content}`)
    return
  }

  /** Since, we can have many tool_calls in our program, we'll loop through the tools
   */

  for (const tool of toolCalls) {
    const functionName = tool.function.name
    const functionArgs = tool.function.arguments

    if (functionName === 'webSearch') {
      const toolResult = await webSearch(JSON.parse(functionArgs))
      // console.log('Tool Result: ', toolResult)
    }
  }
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
        content: 'When was iphone 16 launched?'
        // 'When was iphone 16 launched?'
        // 'What is the current weather like in Delhi?'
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

/** Tools to be used in our project — functions that LLM will call whenever LLM needs to perform the tasks it has no knowledge about, like realtime data or information after knowledge cut-off */

async function webSearch({ query }) {
  // We'll use Tavily to make web search
  console.log('Calling webSearch ...')

  const response = await tvly.search(query)
  console.log(response)
  return 'iphone 16 was launched in September 20, 2024'
}

main()
