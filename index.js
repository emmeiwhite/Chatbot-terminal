import Groq from 'groq-sdk'
import { tavily } from '@tavily/core'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const tvly = tavily({ apiKey: process.env.TAVITY_API_KEY })

export async function main() {
  const chatCompletion = await getGroqChatCompletion()
  // console.log(chatCompletion?.choices[0]?.message)
  // Print the completion returned by the LLM.
  // console.log(JSON.stringify(chatCompletion.choices[0]?.message || ''))

  const toolCalls = chatCompletion?.choices[0]?.message.tool_calls // until tool_calling is happening, we'll have .tool_calls

  // When the toolCalls have stopped and the agent has generated the final answer
  if (!toolCalls) {
    chatCompletion?.choices[0]?.message?.content // once toolCalling stops, we'll get the content property on message
    return
  }

  for (let tool of toolCalls) {
    console.log('tool', tool)
    const functionName = tool.function.name
    const functionArgs = tool.function.arguments

    // Now, we make the function call
    if (functionName === 'webSearch') {
      const toolResult = await webSearch(JSON.parse(functionArgs))
      console.log('Tool result: ', toolResult)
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
          1. webSearch({query}:{query:string}) // Search the realtime data and latest information from the internet
        `
      },
      {
        role: 'user',
        content: 'When was iphone 16 launched?'
        // content: 'What is the current weather in Delhi?'
      }
    ],
    tools: [
      {
        type: 'function',
        function: {
          name: 'webSearch',
          description: 'Search the realtime data and latest information from the internet',
          parameters: {
            // JSON Schema object
            type: 'object',
            properties: {
              query: {
                type: 'string',
                description: 'The search query to perform search on'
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

// Tool Call is a function to put the logic for LLM to call
async function webSearch({ query }) {
  // Here we'll do Tavily API call
  console.log('Calling web search...')

  const response = await tvly.search(query)

  const finalResult = response.results.map(result => result.content).join('\n\n')
  return 'Iphone was launched on  20 September 2024'
}
