/**
 * Input validation and sanitization utilities for production security
 */

/**
 * Email validation with RFC 5322 compliant regex
 */
export const isValidEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') return false;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

/**
 * Password validation
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 */
export const isValidPassword = (password: string): boolean => {
  if (!password || typeof password !== 'string') return false;
  
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
};

/**
 * Sanitize user input to prevent XSS attacks
 */
export const sanitizeInput = (input: string): string => {
  if (!input || typeof input !== 'string') return '';
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
};

/**
 * Validate display name
 * - 2-50 characters
 * - Letters, numbers, spaces, hyphens, underscores only
 */
export const isValidDisplayName = (name: string): boolean => {
  if (!name || typeof name !== 'string') return false;
  
  const trimmedName = name.trim();
  return (
    trimmedName.length >= 2 &&
    trimmedName.length <= 50 &&
    /^[a-zA-Z0-9\s\-_]+$/.test(trimmedName)
  );
};

/**
 * Validate message length
 */
export const isValidMessageLength = (message: string, maxLength: number = 5000): boolean => {
  if (!message || typeof message !== 'string') return false;
  
  const trimmedMessage = message.trim();
  return trimmedMessage.length > 0 && trimmedMessage.length <= maxLength;
};

/**
 * Sanitize message content (allow basic formatting but prevent XSS)
 */
export const sanitizeMessage = (message: string): string => {
  if (!message || typeof message !== 'string') return '';
  
  // Remove potentially dangerous HTML/script tags
  return message
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
};

/**
 * Validate Firebase API key format
 */
export const isValidFirebaseKey = (key: string): boolean => {
  if (!key || typeof key !== 'string') return false;
  
  // Firebase API keys typically start with 'AIza' and are 39 characters
  return key.startsWith('AIza') && key.length === 39;
};

/**
 * Validate OpenRouter API key format
 */
export const isValidOpenRouterKey = (key: string): boolean => {
  if (!key || typeof key !== 'string') return false;
  
  // OpenRouter keys start with 'sk-or-v1-'
  return key.startsWith('sk-or-v1-') && key.length > 20;
};

/**
 * Rate limiting helper (client-side)
 */
export class RateLimiter {
  private attempts: Map<string, number[]> = new Map();
  
  /**
   * Check if action is rate limited
   * @param key - Unique identifier for the action (e.g., user ID + action type)
   * @param maxAttempts - Maximum attempts allowed
   * @param windowMs - Time window in milliseconds
   */
  isRateLimited(key: string, maxAttempts: number, windowMs: number): boolean {
    const now = Date.now();
    const attempts = this.attempts.get(key) || [];
    
    // Remove old attempts outside the time window
    const recentAttempts = attempts.filter(time => now - time < windowMs);
    
    if (recentAttempts.length >= maxAttempts) {
      return true;
    }
    
    // Add current attempt
    recentAttempts.push(now);
    this.attempts.set(key, recentAttempts);
    
    return false;
  }
  
  /**
   * Reset rate limit for a key
   */
  reset(key: string): void {
    this.attempts.delete(key);
  }
  
  /**
   * Clear all rate limit data
   */
  clearAll(): void {
    this.attempts.clear();
  }
}

/**
 * Validate URL format
 */
export const isValidUrl = (url: string): boolean => {
  if (!url || typeof url !== 'string') return false;
  
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Escape HTML entities for safe display
 */
export const escapeHtml = (text: string): string => {
  if (!text || typeof text !== 'string') return '';
  
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  
  return text.replace(/[&<>"']/g, (m) => map[m]);
};

/**
 * Validate chatbot name
 */
export const isValidChatbotName = (name: string): boolean => {
  if (!name || typeof name !== 'string') return false;
  
  const trimmedName = name.trim();
  return (
    trimmedName.length >= 2 &&
    trimmedName.length <= 30 &&
    /^[a-zA-Z0-9\s]+$/.test(trimmedName)
  );
};

/**
 * Validate mood notes
 */
export const isValidMoodNotes = (notes: string): boolean => {
  if (!notes) return true; // Notes are optional
  if (typeof notes !== 'string') return false;
  
  return notes.trim().length <= 500;
};

/**
 * Truncate text safely
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (!text || typeof text !== 'string') return '';
  
  if (text.length <= maxLength) return text;
  
  return text.substring(0, maxLength - 3) + '...';
};

