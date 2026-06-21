# Revisit:

LLMs have a knowledge cut-off date and beyong that date, on its own, it cannot answer anything specific like real-time date (Cricket live updates, weather updates etc) or any event after the cut-off date like launch of new products in the market.

So, we can provide access to external resources/tool like webSearch app to the LLM to make use of it and get us the most upto date information.

Industry has already build some tools specifically for LLMs:

- serper.dev
- Brave Search API
- Tavily : For agentic AI majority of techies are using this tool for Generative AI products. We'll also use tavily.

# Tool Calling

A tool call is nothing but a function call.

# So What is a tool?

A tool is simply a function that we create and tell the LLM to execute the function whenever it needs to, say, make a web search (use webSearch() function or tool for that). And we also describe in detail how to call that function as well.

```js
async function webSearch({ query }) {
  // here we will do a tavily API call

  return 'iphone 16 was launched in September 20, 2024'
}
```

Once we perform the tool Call, we have to feed the content back to the LLM and after that the LLM will provide the result.

Prompt ---> [LLM] ---> Result

```js
            v ^
            | |
            | |
            \ /
            🌐
         (Web Search)

```

So, the result of the Web Search is to be fed again to the LLM.
Which in turn means: We got to make another API call to the LLM.

Tool use link in Groq: https://console.groq.com/docs/tool-use/overview

```js
// Sample request body with tool definitions and messages
{
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "Get current weather for a location",
        "parameters": {
          // JSON Schema object
          "type": "object",
          "properties": {
            "location": {
              "type": "string",
              "description": "City and state, e.g. San Francisco, CA"
            },
            "unit": {
              "type": "string",
              "enum": ["celsius", "fahrenheit"]
            }
          },
          "required": ["location"]
        }
      }
    }
  ],
  "messages": [
    {
      "role": "system",
      "content": "You are a weather assistant. Respond to the user question and use tools if needed to answer the query."
    },
    {
      "role": "user",
      "content": "What's the weather in San Francisco?"
    }
  ],
}

/**
 * This is how we tell the LLM, which tool to use (or which function to call and with which parameter. The Paramet to execute will obviously come from the LLM - as it is the LLM which has received the user prompt in the first place.
 * **/
```

# Points about Tool Calling
