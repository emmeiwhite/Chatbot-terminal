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
          1. webSearch({query}:{query:string}) // Search the realtime data and information from the internet
        `
      },
      {
        role: 'user',
        // content: 'When was iphone 16 launched?'
        content: 'What is the current weather in Delhi?'
      }
    ],
    tools: [
      {
        type: 'function',
        function: {
          name: 'webSearch',
          description: 'Search the realtime data and information from the internet',
          parameters: {
            // JSON Schema object
            type: 'object',
            properties: {
              query: {
                type: 'string',
                description: 'The search query to perform the search on'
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

  return 'Iphone was launched on  20 September 2024'
}
