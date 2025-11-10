// Simple test to verify AI service
import { aiService } from './config/ai.js';

async function testAI() {
  try {
    console.log('Testing AI service...');
    const response = await aiService.generateResponse('Hello, how are you?');
    console.log('AI Response:', response);
  } catch (error) {
    console.error('AI Test Error:', error);
  }
}

// Run test when page loads
if (typeof window !== 'undefined') {
  window.testAI = testAI;
  console.log('AI test function available. Run testAI() in console.');
}
















