import { type Message } from "../types/chat";
import { type MedicalRole } from "@shared/schema";
import { ROLES } from "../types/chat";
import { cn } from "@/lib/utils";

interface MessageListProps {
  messages: Message[];
  currentRole: MedicalRole;
  isLoading: boolean;
}

export function MessageList({ messages, currentRole, isLoading }: MessageListProps) {
  const currentRoleData = ROLES.find(role => role.id === currentRole);

  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30">
      {/* Welcome Message */}
      {messages.length === 0 && (
        <div className="flex justify-center">
          <div className="bg-card rounded-lg p-6 max-w-md text-center border border-border shadow-sm">
            <div className="w-12 h-12 medical-gradient rounded-full mx-auto mb-4 flex items-center justify-center">
              <i className="fas fa-stethoscope text-white"></i>
            </div>
            <h3 className="font-semibold text-foreground mb-2">Welcome to MediChat</h3>
            <p className="text-sm text-muted-foreground">
              I'm your AI medical assistant. I can help answer questions based on your selected role. How can I assist you today?
            </p>
          </div>
        </div>
      )}

      {/* Messages */}
      {messages.map((message) => (
        <div key={message.id} className="chat-message flex items-start space-x-3">
          {message.role === 'user' ? (
            <>
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white flex-shrink-0",
                currentRoleData?.color || "role-patient"
              )}>
                <i className={`fas ${currentRoleData?.icon || 'fa-user'}`}></i>
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-sm font-medium text-foreground">{currentRole}</span>
                  <span className="text-xs text-muted-foreground">{formatTime(message.timestamp)}</span>
                </div>
                <div className="bg-card rounded-lg p-3 border border-border shadow-sm max-w-2xl">
                  <p className="text-sm text-foreground">{message.content}</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 text-secondary-foreground">
                <i className="fas fa-robot"></i>
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-sm font-medium text-foreground">MediChat AI</span>
                  <span className="text-xs text-muted-foreground">{formatTime(message.timestamp)}</span>
                  {message.relevantDocs && message.relevantDocs.length > 0 && (
                    <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                      <i className="fas fa-database w-3 h-3"></i>
                      <span>{message.relevantDocs.length} relevant documents</span>
                    </div>
                  )}
                </div>
                <div className="bg-card rounded-lg p-4 border border-border shadow-sm max-w-3xl">
                  <div className="prose prose-sm max-w-none">
                    {message.content.split('\n').map((paragraph, index) => (
                      <p key={index} className="text-sm text-foreground mb-2 last:mb-0">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      ))}

      {/* Typing Indicator */}
      {isLoading && (
        <div className="chat-message flex items-start space-x-3 typing-indicator">
          <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 text-secondary-foreground">
            <i className="fas fa-robot"></i>
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-1">
              <span className="text-sm font-medium text-foreground">MediChat AI</span>
              <span className="text-xs text-muted-foreground">typing...</span>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border shadow-sm">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-muted-foreground rounded-full typing-dot"></div>
                <div className="w-2 h-2 bg-muted-foreground rounded-full typing-dot"></div>
                <div className="w-2 h-2 bg-muted-foreground rounded-full typing-dot"></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
