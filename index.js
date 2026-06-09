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
        content: 'You are John! You answer the questions being directed at you.'
      },
      {
        role: 'user',
        content: 'What is the current weather like in Delhi?'
        // 'When was iphone 16 launched?'
      }
    ]
  })
}

main()
