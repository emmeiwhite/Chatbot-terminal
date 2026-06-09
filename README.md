# Revisit:

LLMs have a knowledge cut-off date and beyong that date, on its own, it cannot answer anything specific like real-time date (Cricket live updates, weather updates etc) or any event after the cut-off date like launch of new products in the market.

So, we can provide access to external resources/tool like webSearch app to the LLM to make use of it and get us the most upto date information.

Industry has already build some tools specifically for LLMs:

- serper.dev
- Brave Search API
- Tavily : For agentic AI majority of techies are using this tool for Generative AI products.

# Tool Calling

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
