// REVISION TIME
import Groq from 'groq-sdk'
import { tavily } from '@tavily/core'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY })

export async function main() {
  const messages = [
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
  ]

  const chatCompletion = await getGroqChatCompletion(messages)

  // Adding assistant message to the main array.
  messages.push(chatCompletion.choices[0].message)
  const toolCalls = chatCompletion.choices[0]?.message?.tool_calls

  if (!toolCalls) {
    return
  }

  for (const tool of toolCalls) {
    const functionName = tool.function.name
    const functionArgs = tool.function.arguments

    if (functionName === 'webSearch') {
      const toolResult = await webSearch(JSON.parse(functionArgs))
      // console.log('Tool Result: ', toolResult)

      /** Add the toolResult to messages history as well, It requires a special defined syntax */
      messages.push({
        tool_call_id: tool.id,
        role: 'tool',
        content: toolResult,
        name: functionName
      })
    }
  }

  /** Once the messages has a complete history, let's make another LLM call, now with the assistant and tool_call objects added */
  const chatCompletion2 = await getGroqChatCompletion(messages)

  // This should be the final result 🤞
  console.log(JSON.stringify(chatCompletion2.choices[0].message, null, 2))
}

export async function getGroqChatCompletion(messages) {
  return groq.chat.completions.create({
    model: 'openai/gpt-oss-20b',
    temperature: 0,
    messages: messages,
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

async function webSearch({ query }) {
  console.log('Calling webSearch ...')

  const response = await tvly.search(query)

  const toolResult = response.results.map(obj => obj.content).join('\n\n')
  return toolResult
}

main()
