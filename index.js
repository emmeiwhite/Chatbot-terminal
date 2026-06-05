import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function main() {
  const chatCompletion = await getGroqChatCompletion()
  // Print the completion returned by the LLM.
  console.log(chatCompletion.choices[0]?.message?.content || '')
}

export async function getGroqChatCompletion() {
  return groq.chat.completions.create({
    messages: [
      {
        role: 'system',
        content: 'You are a smart personal assistant who answers the asked questions'
      },
      {
        role: 'user',
        // content: 'When was iphone 16 launched?'
        content: 'What is the current weather in Delhi?'
      }
    ],
    model: 'openai/gpt-oss-20b',
    temperature: 0
  })
}

main()
