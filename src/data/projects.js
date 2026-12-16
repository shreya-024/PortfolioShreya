// ADD NEW PROJECTS HERE. Each entry becomes a card page and a floating
// monitor in the 3D scene automatically. Keep highlights to 2 or 3 short lines.
//
// {
//   id: 'unique-id',
//   title: 'Project name',
//   tagline: 'One punchy line',
//   stack: ['React', 'Node'],
//   highlights: ['Short win 1', 'Short win 2'],
//   links: { github: '...', live: '...' },   // both optional
//   color: '#f7a8b8',                          // monitor accent in 3D
// }

export const projects = [
  {
    id: 'mindraft',
    title: 'Mindraft',
    tagline: 'A WhatsApp bot with a real memory',
    stack: ['FastAPI', 'Qdrant', 'Redis', 'Kubernetes', 'Supabase'],
    highlights: [
      'Microservices on k3s: webhook, RAG retrieval and 4 MCP tool servers',
      'Redis queue keeps bursty traffic lossless',
      'Qdrant + Sentence Transformers for semantic search',
    ],
    links: { github: 'https://github.com/shreya-024/Mindraft' },
    color: '#f7a8b8',
  },
  {
    id: 'workpod',
    title: 'WorkPod',
    tagline: 'A workplace simulator with AI teammates',
    stack: ['React', 'Node.js', 'MongoDB', 'Socket.IO', 'Groq'],
    highlights: [
      'Llama 3 personas with hindsight memory and guardrails',
      'Live whiteboards, video meets and shared coding',
      'Vercel + Render with persistent WebSockets',
    ],
    links: {
      live: 'https://work-simulation-platform.vercel.app/',
      github: 'https://github.com/shreya-024/work-simulation-platform',
    },
    color: '#b79cff',
  },
];
