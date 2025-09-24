import { type MedicalRole } from "@shared/schema";
import { ROLES } from "../types/chat";
import { cn } from "@/lib/utils";

interface RoleSelectorProps {
  currentRole: MedicalRole;
  onRoleChange: (role: MedicalRole) => void;
  messageCount: number;
  sessionDuration: string;
}

export function RoleSelector({ currentRole, onRoleChange, messageCount, sessionDuration }: RoleSelectorProps) {
  const currentRoleData = ROLES.find(role => role.id === currentRole);

  return (
    <div className="w-80 bg-card border-r border-border flex flex-col hidden lg:flex">
      <div className="p-6 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground mb-4">Select Your Role</h2>
        
        <div className="space-y-2">
          {ROLES.map((role) => (
            <button
              key={role.id}
              data-testid={`role-button-${role.id.toLowerCase().replace(' ', '-')}`}
              onClick={() => onRoleChange(role.id)}
              className="w-full flex items-center justify-between p-3 text-left hover:bg-muted rounded-lg transition-colors border border-transparent hover:border-border"
            >
              <div className="flex items-center space-x-3">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white",
                  role.color
                )}>
                  <i className={`fas ${role.icon}`}></i>
                </div>
                <div>
                  <div className="font-medium text-foreground">{role.name}</div>
                  <div className="text-xs text-muted-foreground">{role.description}</div>
                </div>
              </div>
              <i className={cn(
                "fas fa-check text-primary transition-opacity",
                currentRole === role.id ? "opacity-100" : "opacity-0"
              )}></i>
            </button>
          ))}
        </div>
      </div>
      
      {/* Session Info */}
      <div className="p-6 mt-auto border-t border-border">
        <div className="bg-muted rounded-lg p-4">
          <div className="flex items-center space-x-3 mb-3">
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white",
              currentRoleData?.color || "role-patient"
            )}>
              <i className={`fas ${currentRoleData?.icon || 'fa-user'}`}></i>
            </div>
            <div>
              <div className="font-medium text-foreground text-sm" data-testid="current-role">
                {currentRole}
              </div>
              <div className="text-xs text-muted-foreground">Current Role</div>
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            <div className="flex justify-between mb-1">
              <span>Session:</span>
              <span data-testid="session-duration">{sessionDuration}</span>
            </div>
            <div className="flex justify-between">
              <span>Messages:</span>
              <span data-testid="message-count">{messageCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
