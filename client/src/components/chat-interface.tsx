import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { type MedicalRole } from "@shared/schema";
import { type ChatState, type Message, ROLES } from "../types/chat";
import { chatApi } from "../lib/api";
import { RoleSelector } from "./role-selector";
import { MessageList } from "./message-list";
import { MessageInput } from "./message-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";

export function ChatInterface() {
  const [chatState, setChatState] = useState<ChatState>({
    currentRole: 'Patient',
    messages: [],
    isLoading: false,
    messageCount: 0,
    sessionDuration: '0 min'
  });

  const [sessionStartTime] = useState(new Date());
  const isMobile = useIsMobile();
  const { toast } = useToast();

  // Update session duration
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const diffInMinutes = Math.floor((now.getTime() - sessionStartTime.getTime()) / (1000 * 60));
      setChatState(prev => ({
        ...prev,
        sessionDuration: `${diffInMinutes} min`
      }));
    }, 60000);

    return () => clearInterval(interval);
  }, [sessionStartTime]);

  const sendMessageMutation = useMutation({
    mutationFn: chatApi.sendMessage,
    onSuccess: (response) => {
      const newMessage: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
        relevantDocs: response.relevantDocs
      };

      setChatState(prev => ({
        ...prev,
        messages: [...prev.messages, newMessage],
        isLoading: false,
        sessionId: response.sessionId,
        messageCount: prev.messageCount + 1
      }));
    },
    onError: (error) => {
      setChatState(prev => ({ ...prev, isLoading: false }));
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send message",
        variant: "destructive"
      });
    }
  });

  const handleRoleChange = (role: MedicalRole) => {
    setChatState(prev => ({
      ...prev,
      currentRole: role,
      messages: [], // Clear messages when changing roles
      sessionId: undefined,
      messageCount: 0
    }));
  };

  const handleSendMessage = (message: string) => {
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date()
    };

    setChatState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true,
      messageCount: prev.messageCount + 1
    }));

    sendMessageMutation.mutate({
      role: chatState.currentRole,
      query: message,
      sessionId: chatState.sessionId
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 medical-gradient rounded-lg flex items-center justify-center">
                <i className="fas fa-stethoscope text-white text-sm"></i>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">MediChat</h1>
                <p className="text-xs text-muted-foreground">AI-Powered Medical Assistant</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-accent rounded-full"></div>
                <span>Online</span>
              </div>
              <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                <i className="fas fa-cog text-muted-foreground"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Role Selector */}
        <RoleSelector
          currentRole={chatState.currentRole}
          onRoleChange={handleRoleChange}
          messageCount={chatState.messageCount}
          sessionDuration={chatState.sessionDuration}
        />

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Mobile Role Selector */}
          {isMobile && (
            <div className="bg-card border-b border-border p-4">
              <Select value={chatState.currentRole} onValueChange={(value) => handleRoleChange(value as MedicalRole)}>
                <SelectTrigger data-testid="mobile-role-select" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      <div className="flex items-center space-x-2">
                        <i className={`fas ${role.icon}`}></i>
                        <span>{role.name} - {role.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <MessageList
            messages={chatState.messages}
            currentRole={chatState.currentRole}
            isLoading={chatState.isLoading}
          />

          <MessageInput
            currentRole={chatState.currentRole}
            onSendMessage={handleSendMessage}
            isLoading={chatState.isLoading}
          />
        </div>
      </div>
    </div>
  );
}
