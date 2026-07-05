export const sendAssistantMessage = async (_message: string) => {
  return {
    reply: 'Your financial agent recommends allocating 15% of the incoming salary into your travel goal and paying the upcoming utility bill automatically.',
  }
}

export const fetchAgentSummary = async () => {
  return {
    proactiveItems: [
      {
        title: 'Schedule payment reminder',
        description: 'Your electricity bill is due in 2 days. The agent can schedule a secure auto-pay to keep your score high.',
        badge: 'Reminder',
      },
    ],
  }
}
