import prompts from './prompts.json';

/**
 * DomainOrchestrator handles the logic for switching between domain personas
 * and generating contextual responses based on the selected domain.
 */
class DomainOrchestrator {
  constructor() {
    this.currentDomain = 'coding';
    this.conversationHistory = [];
  }

  /**
   * Switch to a different domain
   * @param {string} domain - The domain to switch to (coding, cooking, business)
   */
  switchDomain(domain) {
    if (prompts[domain]) {
      this.currentDomain = domain;
      return prompts[domain];
    }
    throw new Error(`Domain "${domain}" not found`);
  }

  /**
   * Get the current domain configuration
   * @returns {object} Current domain configuration
   */
  getCurrentDomain() {
    return prompts[this.currentDomain];
  }

  /**
   * Get all available domains
   * @returns {array} Array of domain keys
   */
  getAllDomains() {
    return Object.keys(prompts);
  }

  /**
   * Get domain configuration by key
   * @param {string} domain - Domain key
   * @returns {object} Domain configuration
   */
  getDomainConfig(domain) {
    return prompts[domain];
  }

  /**
   * Process user message and generate AI response
   * This is a mock implementation - in production, this would call your LLM API
   * @param {string} userMessage - The user's message
   * @param {string} action - Optional quick action (simplify, example, quiz)
   * @returns {object} Response object with message and interactive triggers
   */
  async processMessage(userMessage, action = null) {
    const domain = this.getCurrentDomain();
    
    // Add to conversation history
    this.conversationHistory.push({
      role: 'user',
      content: userMessage,
      domain: this.currentDomain,
      timestamp: new Date().toISOString()
    });

    // Mock AI response based on domain and action
    let response = this.generateMockResponse(userMessage, action, domain);
    
    // Add AI response to history
    this.conversationHistory.push({
      role: 'assistant',
      content: response.message,
      domain: this.currentDomain,
      timestamp: new Date().toISOString()
    });

    return response;
  }

  /**
   * Generate a mock response based on domain
   * In production, replace this with actual LLM API calls
   */
  generateMockResponse(userMessage, action, domain) {
    let message = '';
    
    // Handle quick actions
    if (action === 'simplify') {
      message = this.generateSimplifiedResponse(userMessage, domain);
    } else if (action === 'example') {
      message = this.generateExampleResponse(userMessage, domain);
    } else if (action === 'quiz') {
      message = this.generateQuizResponse(userMessage, domain);
    } else {
      message = this.generateStandardResponse(userMessage, domain);
    }

    // Select random interactive trigger
    const triggers = domain.interactiveTriggers;
    const selectedTrigger = triggers[Math.floor(Math.random() * triggers.length)];

    return {
      message,
      interactiveTrigger: selectedTrigger,
      domain: this.currentDomain
    };
  }

  generateStandardResponse(userMessage, domain) {
    const responses = {
      coding: `## Technical Analysis\n\nBased on your query about "${userMessage}", here's a **structured approach**:\n\n**Key Concepts:**\n- Use modern ES6+ syntax for cleaner code\n- Follow SOLID principles for maintainability\n- Implement proper error handling\n\n**Implementation Strategy:**\n\`\`\`javascript\n// Example code structure\nconst solution = (input) => {\n  // Your logic here\n  return result;\n};\n\`\`\`\n\n**Quick Tip:** Always write tests before deploying to production.`,
      
      cooking: `## Culinary Exploration\n\nAh, you're asking about "${userMessage}"! Let me paint you a delicious picture.\n\n**Flavor Profile:**\nImagine the **aromatic blend** of fresh herbs meeting perfectly seared ingredients. The key is in the technique and timing.\n\n**Step-by-Step:**\n1. **Prep** your ingredients with care\n2. **Heat** your pan to the right temperature\n3. **Season** generously and taste as you go\n4. **Plate** with artistic flair\n\n**Quick Tip:** Fresh ingredients make all the difference - visit your local farmer's market!`,
      
      business: `## Strategic Analysis\n\nRegarding "${userMessage}", here's the **executive summary**:\n\n**Market Opportunity:**\n- **TAM**: Total addressable market shows strong potential\n- **Competitive Edge**: Differentiation through innovation\n- **ROI Timeline**: 12-18 months to profitability\n\n**Action Items:**\n1. Validate assumptions with customer interviews\n2. Build MVP within 90 days\n3. Iterate based on metrics\n\n**Quick Tip:** Focus on one key metric that drives growth - measure it obsessively.`,

      science: `## Scientific Exploration\n\nGreat question about "${userMessage}"! Let's dive into the science.\n\n**The Core Concept:**\nScience is all about asking "why" and "how." This topic connects to fundamental principles that shape our world.\n\n**Key Scientific Facts:**\n- Everything is made of **atoms** — the building blocks of matter\n- **Energy** cannot be created or destroyed, only transformed\n- The universe follows **predictable laws** we can observe and test\n\n**Real-World Connection:**\nYou can see this principle at work every single day — from the food you eat to the device you're reading this on.\n\n**Quick Tip:** The best scientists stay curious — never stop asking "what if?"`
    };

    return responses[this.currentDomain] || 'I can help with that!';
  }

  generateSimplifiedResponse(userMessage, domain) {
    const responses = {
      coding: `## Simplified Explanation\n\nLet me break down "${userMessage}" in **plain terms**:\n\nThink of it like organizing your closet - everything needs a place, and you need a system to find things quickly.\n\n**In Simple Steps:**\n1. Start with the basics\n2. Build one piece at a time\n3. Test each piece before moving on\n\n**Quick Tip:** If you can't explain it simply, you don't understand it well enough.`,
      
      cooking: `## Kitchen Basics\n\nLet's simplify "${userMessage}" - no fancy chef talk!\n\n**The Easy Way:**\n- Use what you have in your pantry\n- Don't stress about perfection\n- Taste and adjust as you go\n\n**Bottom Line:** Good food is about love and practice, not complicated techniques.\n\n**Quick Tip:** When in doubt, add butter and garlic - they fix most things!`,
      
      business: `## Executive Summary\n\nHere's "${userMessage}" in **plain business terms**:\n\n**The Core Idea:** Solve a real problem for real people who will pay for it.\n\n**Three Things to Focus On:**\n1. Customer acquisition cost\n2. Lifetime value\n3. Product-market fit\n\n**Quick Tip:** Revenue solves most startup problems - focus on getting paying customers fast.`,

      science: `## Science Made Simple\n\nLet me explain "${userMessage}" like you're hearing it for the first time!\n\n**The Simple Version:**\nImagine you're watching a magic trick — science is just figuring out how the trick works.\n\n**Think of it this way:**\n- **Physics** = rules of how things move and interact\n- **Chemistry** = what things are made of and how they change\n- **Biology** = how living things work and survive\n\n**Bottom Line:** Every complex idea in science is just a few simple rules stacked together.\n\n**Quick Tip:** Draw a diagram — visual thinking makes science click instantly!`
    };

    return responses[this.currentDomain];
  }

  generateExampleResponse(userMessage, domain) {
    const responses = {
      coding: `## Code Example\n\nHere's a **practical example** for "${userMessage}":\n\n\`\`\`javascript\n// Real-world implementation\nclass DataProcessor {\n  constructor(data) {\n    this.data = data;\n  }\n\n  process() {\n    return this.data\n      .filter(item => item.isValid)\n      .map(item => this.transform(item));\n  }\n\n  transform(item) {\n    return {\n      ...item,\n      processed: true,\n      timestamp: Date.now()\n    };\n  }\n}\n\n// Usage\nconst processor = new DataProcessor(rawData);\nconst result = processor.process();\n\`\`\`\n\n**Quick Tip:** Copy this example and modify it for your specific use case.`,
      
      cooking: `## Recipe Example\n\nHere's a **delicious example** related to "${userMessage}":\n\n**Quick Garlic Butter Pasta** (Serves 2)\n\n**Ingredients:**\n- 200g pasta of choice\n- 4 cloves garlic, minced\n- 3 tbsp butter\n- Fresh parsley\n- Parmesan cheese\n- Salt & pepper\n\n**Method:**\n1. Boil pasta until al dente\n2. Sauté garlic in butter (don't burn!)\n3. Toss pasta in garlic butter\n4. Top with parsley and parmesan\n\n**Quick Tip:** Save some pasta water - it's liquid gold for adjusting sauce consistency!`,
      
      business: `## Business Case Example\n\nHere's a **real-world scenario** for "${userMessage}":\n\n**Case Study: SaaS Pricing Strategy**\n\n**Company:** ProjectFlow (fictional)\n**Challenge:** Low conversion from free to paid\n\n**Solution Implemented:**\n- Tier 1: $29/mo (solo users)\n- Tier 2: $99/mo (teams up to 10)\n- Tier 3: Custom (enterprise)\n\n**Results After 6 Months:**\n- 23% conversion rate (up from 8%)\n- $47K MRR\n- 89% retention\n\n**Quick Tip:** Test pricing with real customers - surveys lie, credit cards don't.`,

      science: `## Science in Action\n\nHere's a **real-world example** of "${userMessage}":\n\n**Experiment: Newton's Third Law**\n\n**What you need:**\n- A balloon\n- Some open space\n\n**What to do:**\n1. Blow up the balloon but don't tie it\n2. Let it go and watch it fly!\n\n**What's happening:**\nThe air rushing out (action force) pushes the balloon forward (reaction force). This is the same principle that launches **rockets into space**!\n\n**Real-World Connections:**\n- Jet engines use this to fly planes\n- Squid and octopus use it to swim\n- It's why you slide back when you jump off a boat\n\n**Quick Tip:** Science experiments don't need a lab — your kitchen is full of them!`
    };

    return responses[this.currentDomain];
  }

  generateQuizResponse(userMessage, domain) {
    const responses = {
      coding: `## Quick Quiz Challenge\n\nLet's test your knowledge on "${userMessage}"!\n\n**Question 1:** What's the time complexity of a binary search?\na) O(n)\nb) O(log n)\nc) O(n²)\n\n**Question 2:** Which is better for immutability?\na) \`let\`\nb) \`const\`\nc) \`var\`\n\n**Question 3:** What does REST stand for?\n\n**Quick Tip:** The best way to learn is by doing - build something today!`,
      
      cooking: `## Kitchen Quiz Time\n\nLet's see what you know about "${userMessage}"!\n\n**Question 1:** What temperature should you sear a steak?\na) Low heat\nb) Medium heat\nc) High heat\n\n**Question 2:** What does "al dente" mean?\na) Soft and mushy\nb) Firm to the bite\nc) Crunchy\n\n**Question 3:** Name three mother sauces in French cuisine.\n\n**Quick Tip:** Every mistake in the kitchen is a lesson - embrace them!`,
      
      business: `## Strategy Quiz\n\nTest your business acumen on "${userMessage}"!\n\n**Question 1:** What's a healthy SaaS churn rate?\na) 15% monthly\nb) 5% monthly\nc) 2% monthly\n\n**Question 2:** CAC stands for:\na) Customer Acquisition Cost\nb) Company Annual Capital\nc) Conversion Analysis Chart\n\n**Question 3:** What's the rule of 40 in SaaS?\n\n**Quick Tip:** Know your numbers cold - they tell the story of your business.`,

      science: `## Science Quiz\n\nLet's test your scientific knowledge on "${userMessage}"!\n\n**Question 1:** What is the speed of light?\na) 300,000 km/s\nb) 150,000 km/s\nc) 500,000 km/s\n\n**Question 2:** What is the powerhouse of the cell?\na) Nucleus\nb) Mitochondria\nc) Ribosome\n\n**Question 3:** What force keeps planets in orbit around the sun?\n\n**Bonus:** Name the three states of matter and give one example of each.\n\n**Quick Tip:** Science is built on questions — the more you ask, the more you learn!`
    };

    return responses[this.currentDomain];
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    this.conversationHistory = [];
  }

  /**
   * Get conversation history
   */
  getHistory() {
    return this.conversationHistory;
  }
}

export default DomainOrchestrator;
