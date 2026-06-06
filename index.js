import Groq from 'groq-sdk'
import { tavily } from '@tavily/core'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const tvly = tavily({ apiKey: process.env.TAVITY_API_KEY })

export async function main() {
  /** --- We are keeping the message variable outside the to push results on to it for subsequent
   * responses to be added for history. We have to reuse it--- */
  const messages = [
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
  ]

  const chatCompletion = await getGroqChatCompletion(messages) // passing messages downwards

  // Maintaining message history
  messages.push(chatCompletion.choices[0].message)

  const toolCalls = chatCompletion?.choices[0]?.message.tool_calls // call until tool_calling is happening, we'll have .tool_calls

  // When the toolCalls have stopped and the agent has generated the final answer
  if (!toolCalls) {
    chatCompletion?.choices[0]?.message?.content // once toolCalling stops, we'll get the content property on message
    return
  }

  for (let tool of toolCalls) {
    const functionName = tool.function.name
    const functionArgs = tool.function.arguments

    // Now, we make the function call
    if (functionName === 'webSearch') {
      const toolResult = await webSearch(JSON.parse(functionArgs))
      // adding the tool call result to the messages (once again)
      messages.push({
        tool_call_id: tool.id,
        role: 'tool',
        name: functionName,
        content: toolResult
      })
      /** Now, our messages array has a full history */

      console.log('Messages with pushed item:')
      console.log(messages)

      /** With this updates message history, we'll need to call the LLM again */

      const chatCompletion2 = await getGroqChatCompletion(messages) // passing messages downwards

      console.log('THE FINAL RESULT USING TOOL CALLING IS: ')
      console.log(chatCompletion2?.choices[0]?.message) // ** The Final Result by managining proper history of the messages **
    }
  }

  // The first function call ends after the above loop executes.
  /** IMPORTANT:
   *  Now, once we have the toolResult, we must
   * fed it back to the LLM so that it uses this information to generate the final Result!
   */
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

  return finalResult
}
