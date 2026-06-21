// REVISION TIME
import readline from 'node:readline/promises'
import Groq from 'groq-sdk'
import { tavily } from '@tavily/core'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY })

export async function main() {
  // We must create interface for readline first
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  })

  // Initial Message (System and User)
  const messages = [
    {
      role: 'system',
      content: `You are a smart personal assistant who answers the asked questions.
        You have access to the following tools:
        1. webSearch({query}:{query:string}) // Search the latest information and realtime data on the internet.
        2. weatherTool({query}:{query:string}) // Get the weather of a location.
        current date and time: ${new Date().toUTCString()}`
    }
    // {
    //   role: 'user',
    //   content: 'Hi!'
    //   // 'When was iphone 16 launched?'
    //   // 'What is the current weather like in Delhi?'
    // }
  ]

  while (true) {
    const question = await rl.question('You: ')
    // Keeps making tool call until LLM gets the result

    if (question === 'bye') {
      break
    }

    messages.push({
      role: 'user',
      content: question
    })

    while (true) {
      const chatCompletion = await getGroqChatCompletion(messages) //  LLM Calls

      // Keep adding LLM history after each LLM Call to manage messages history
      messages.push(chatCompletion.choices[0].message)

      const toolCalls = chatCompletion.choices[0]?.message?.tool_calls

      if (!toolCalls) {
        // Here, we put our final answer, as soon as the tool calling stops, the "content" property contains the result
        console.log(`Assistant: ${chatCompletion.choices[0].message.content}`)
        break
      }

      for (const tool of toolCalls) {
        const functionName = tool.function.name
        const functionArgs = tool.function.arguments

        if (functionName === 'webSearch') {
          const toolResult = await webSearch(JSON.parse(functionArgs))

          // That's how we add toolResult to the messages array. Because there can be many tools and we have to distinguish between each tool, hence tool_call_id for each tool.
          messages.push({
            tool_call_id: tool.id,
            role: 'tool',
            content: toolResult,
            name: functionName
          })
        }
      }
    }

    console.log('Chat History: ', messages)
  }

  rl.close() // release the resource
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
      },
      {
        type: 'function',
        function: {
          name: 'weatherTool',
          description: 'Return the weather of a specific location',
          parameters: {
            // JSON Schema object
            type: 'object',
            properties: {
              query: {
                type: 'string',
                description: 'The Location to find the weather of.'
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

async function weatherTool({ query }) {
  console.log('Calling weather tool ...')

  return 'Good'
}

main()
