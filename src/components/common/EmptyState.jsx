import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({ 
  icon: Icon = Inbox, 
  title = 'No records found', 
  message = 'There are currently no items to display in this list.',
  action = null
}) {
  return (
    <div className="state-container">
      <Icon className="state-icon" />
      <h3 className="state-title">{title}</h3>
      <p className="state-desc">{message}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
