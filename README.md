# MultiDomainHub

A Multi-Domain Knowledge Hub AI web app that switches expertise between Coding, Cooking, and Business domains.

## Features

- **Domain Switcher**: Toggle between Coding Expert, Culinary Guide, and Business Strategist
- **Interactive Chat**: Domain-specific AI responses with tailored tone and format
- **Quick Actions**: Simplify, Give Example, and Quiz Me buttons
- **Interactive Triggers**: Follow-up suggestion buttons after each AI response

## Getting Started

### Install dependencies

```bash
npm install
```

### Run the development server

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
multidomainhub/
├── public/
│   └── index.html
├── src/
│   ├── App.js                  # Main chat UI component
│   ├── DomainOrchestrator.js   # Domain switching logic
│   ├── prompts.json            # Domain persona configurations
│   ├── index.js                # React entry point
│   └── index.css               # Tailwind CSS imports
├── package.json
├── tailwind.config.js
└── postcss.config.js
```

## Connecting a Real LLM

To connect a real LLM (e.g., OpenAI), update the `processMessage` method in `DomainOrchestrator.js`:

```javascript
async processMessage(userMessage, action = null) {
  const domain = this.getCurrentDomain();
  
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.REACT_APP_OPENAI_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: domain.systemPrompt },
        ...this.conversationHistory,
        { role: 'user', content: userMessage }
      ]
    })
  });

  const data = await response.json();
  return {
    message: data.choices[0].message.content,
    interactiveTrigger: domain.interactiveTriggers[0],
    domain: this.currentDomain
  };
}
```

Add your API key to a `.env` file:
```
REACT_APP_OPENAI_KEY=your_key_here
```
