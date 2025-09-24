import { useState, useRef, useEffect } from "react";
import { type MedicalRole } from "@shared/schema";

interface MessageInputProps {
  currentRole: MedicalRole;
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

export function MessageInput({ currentRole, onSendMessage, isLoading }: MessageInputProps) {
  const [messageText, setMessageText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = () => {
    if (messageText.trim() && !isLoading) {
      onSendMessage(messageText.trim());
      setMessageText("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }, [messageText]);

  return (
    <div className="border-t border-border bg-card p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-end space-x-3">
          <div className="flex-1">
            <div className="relative">
              <textarea
                ref={textareaRef}
                data-testid="message-input"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask a medical question as a ${currentRole}...`}
                className="w-full p-3 pr-12 border border-border rounded-xl bg-background text-foreground placeholder-muted-foreground resize-none focus:ring-2 focus:ring-ring focus:border-transparent"
                rows={1}
                style={{ minHeight: '44px', maxHeight: '120px' }}
                disabled={isLoading}
              />
              <button
                data-testid="attach-file"
                className="absolute right-3 bottom-3 p-1 text-muted-foreground hover:text-foreground transition-colors"
                disabled={isLoading}
              >
                <i className="fas fa-paperclip text-sm"></i>
              </button>
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
              <div className="flex items-center space-x-4">
                <span>Press Enter to send, Shift+Enter for new line</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-shield-alt text-accent"></i>
                <span>HIPAA Compliant</span>
              </div>
            </div>
          </div>
          
          <button
            data-testid="send-message"
            onClick={handleSubmit}
            disabled={!messageText.trim() || isLoading}
            className="bg-primary hover:bg-primary/90 text-primary-foreground p-3 rounded-xl transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <i className="fas fa-paper-plane text-sm"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
