export const config = {
  "title": "AI Omnichannel Support Platform",
  "subtitle": "One inbox for customer requests across channels",
  "domain": "Customer Experience",
  "accent": "#0891b2",
  "secondary": "#0d9488",
  "entity": "thread",
  "features": [
    "Shared inbox across four channels",
    "Automated intent and urgency triage",
    "Channel-aware reply drafting",
    "Ownership assignment and audit"
  ],
  "records": [
    {
      "id": "OM-3001",
      "customer": "Noah Harris",
      "subject": "Return eligibility for headphones",
      "channel": "WhatsApp",
      "priority": "Medium",
      "status": "new",
      "detail": "Bought 9 days ago; asks about return policy.",
      "assignee": "Unassigned",
      "intent": "Returns"
    },
    {
      "id": "OM-3002",
      "customer": "Priya Shah",
      "subject": "SaaS account upgrade",
      "channel": "Email",
      "priority": "High",
      "status": "new",
      "detail": "Requests team plan upgrade and invoice details.",
      "assignee": "Unassigned",
      "intent": "Billing"
    },
    {
      "id": "OM-3003",
      "customer": "Luca Bianchi",
      "subject": "Warranty coverage",
      "channel": "Website Chat",
      "priority": "Low",
      "status": "new",
      "detail": "Asks whether a component is covered for 12 months.",
      "assignee": "Unassigned",
      "intent": "Warranty"
    },
    {
      "id": "OM-3004",
      "customer": "Emma Wilson",
      "subject": "Order delivered to wrong address",
      "channel": "Voice",
      "priority": "High",
      "status": "new",
      "detail": "Delivery record does not match the customer address.",
      "assignee": "Unassigned",
      "intent": "Delivery"
    }
  ],
  "steps": [
    "Unify inbound channels",
    "Classify intent and urgency",
    "Assign support owner",
    "Prepare channel-aware draft",
    "Close with audit trail"
  ],
  "outcome": "Messages are simulated; this demo never contacts a real customer.",
  "metrics": [
    "Open conversations",
    "Channels connected (demo)",
    "Assigned threads",
    "Closed threads"
  ],
  "slug": "ai-omnichannel-support-platform",
  "actions": [
    {
      "key": "triage",
      "label": "AI triage"
    },
    {
      "key": "assign",
      "label": "Assign owner"
    },
    {
      "key": "draft",
      "label": "Draft reply"
    },
    {
      "key": "close",
      "label": "Close thread"
    }
  ]
};
function apply(record,action){
 const allowed={triage:['new'],assign:['triaged'],draft:['assigned'],close:['drafted']};
 if(!allowed[action]?.includes(record.status))throw new Error(`Cannot ${action} a ${record.status} thread`);
 if(action==='triage'){record.status='triaged';record.note=`${record.priority} priority · ${record.intent} intent · routed for manual review.`;}
 if(action==='assign'){record.status='assigned';record.assignee=record.priority==='High'?'Senior Support':'Support Team';record.note=`Assigned to ${record.assignee} (simulated).`;}
 if(action==='draft'){record.status='drafted';record.suggestion=`Hi ${record.customer.split(' ')[0]}, thanks for reaching out about ${record.subject.toLowerCase()}. Our team will verify the details and respond with next steps shortly.`;record.note='Channel-appropriate draft prepared, not delivered.';}
 if(action==='close'){record.status='closed';record.note='Thread marked closed in local simulation.';}
 return record.note;
}
config.apply=apply;
