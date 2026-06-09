# Tool Calling

Once we perform the tool Call, we have to feed the content back to the LLM and after that the LLM will provide the result.

---> Prompt [LLM] ---> Result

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
