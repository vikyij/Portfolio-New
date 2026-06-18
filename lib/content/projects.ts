import { Project } from '@/types/content';

export const projects: Project[] = [
  // ── AI Projects ────────────────────────────────────────────────────────────
  {
    id: 'ai-1',
    slug: 'rag-document-assistant',
    title: 'RAG Document Assistant',
    description:
      'An AI-powered document Q&A system that ingests PDFs and answers natural-language questions using a retrieval-augmented generation pipeline built with LangChain and Pinecone.',
    image: '/images/projects/rag-document-assistant.png',
    techStack: ['Python', 'LangChain', 'Pinecone', 'OpenAI API', 'FastAPI', 'Next.js'],
    category: 'AI Projects',
    githubUrl: 'https://github.com/vikky/rag-document-assistant',
    liveDemoUrl: 'https://rag-demo.example.com',
    caseStudy: {
      overview:
        'Built a production-ready RAG pipeline that lets users upload documents and ask questions in plain English. The system retrieves semantically relevant chunks and synthesises accurate answers, dramatically reducing the time spent searching through long documents.',
      problemStatement:
        'Knowledge workers spend significant time locating information inside large PDF libraries — policy documents, research papers, technical manuals. Traditional keyword search misses synonyms and context; a semantic retrieval layer was needed.',
      technicalApproach:
        'Documents are chunked with a sliding window strategy, embedded via the OpenAI Embeddings API, and stored in a Pinecone vector index. At query time, the top-k chunks are retrieved and passed to GPT-4 via a LangChain RetrievalQA chain with a custom prompt template that enforces citation of source pages.',
      keyDecisions:
        'Chose Pinecone over a self-hosted FAISS index to avoid operational overhead. Selected a 512-token chunk size with 10% overlap after empirical testing showed it balanced retrieval recall and context window usage. Used streaming responses to improve perceived latency.',
      results:
        'Achieved answer accuracy of ~87% on an internal evaluation set of 200 question-answer pairs. Reduced average document lookup time from 8 minutes to under 30 seconds in user testing. Deployed to AWS Lambda + API Gateway with p95 latency under 2 seconds.',
      techStackUsed: ['Python', 'LangChain', 'Pinecone', 'OpenAI API', 'FastAPI', 'AWS Lambda', 'Next.js', 'TypeScript'],
    },
  },
  {
    id: 'ai-2',
    slug: 'fairness-contrastive-learning',
    title: 'Fairness in Contrastive Learning',
    description:
      'MSc research project investigating fairness constraints in self-supervised contrastive learning models, examining how representation bias propagates through SimCLR-style pretraining and proposing mitigation strategies.',
    image: '/images/projects/fairness-contrastive.png',
    techStack: ['Python', 'PyTorch', 'SimCLR', 'NumPy', 'Matplotlib', 'Jupyter'],
    category: 'AI Projects',
    githubUrl: 'https://github.com/vikky/fairness-contrastive-learning',
    caseStudy: null,
  },

  // ── Cloud Projects ─────────────────────────────────────────────────────────
  {
    id: 'cloud-1',
    slug: 'serverless-event-pipeline',
    title: 'Serverless Event Processing Pipeline',
    description:
      'A fully serverless AWS data pipeline that ingests high-volume events via Kinesis, processes them through Lambda, and persists aggregated metrics to DynamoDB — all provisioned with Terraform.',
    image: '/images/projects/serverless-pipeline.png',
    techStack: ['AWS Lambda', 'Kinesis', 'DynamoDB', 'Terraform', 'Python', 'CloudWatch'],
    category: 'Cloud Projects',
    githubUrl: 'https://github.com/vikky/serverless-event-pipeline',
    liveDemoUrl: undefined,
    caseStudy: {
      overview:
        'Designed and deployed a cost-efficient event streaming pipeline to replace a monolithic batch job that ran nightly, bringing near-real-time analytics to a previously lag-prone reporting system.',
      problemStatement:
        'The existing nightly batch job could not scale to handle traffic spikes and produced stale data that delayed business decisions by up to 24 hours.',
      technicalApproach:
        'Events are published to a Kinesis Data Stream by client applications. Lambda consumers process each shard in parallel, apply transformation logic, and write aggregated records to DynamoDB. A dead-letter SQS queue captures failed events for replay. The entire stack is defined in Terraform modules for reproducible deployments.',
      keyDecisions:
        'Chose Kinesis over SQS for ordered, replayable event ingestion. Used DynamoDB single-table design with composite sort keys to support multiple query patterns without additional indexes. Terraform remote state is stored in S3 with DynamoDB locking.',
      results:
        'Reduced data latency from 24 hours to under 60 seconds. Infrastructure cost decreased by 40% compared to the previous EC2-based batch system. Pipeline handles 10k events/second at peak with auto-scaling.',
      techStackUsed: ['AWS Lambda', 'Kinesis', 'DynamoDB', 'SQS', 'Terraform', 'Python', 'CloudWatch', 'S3'],
    },
  },
  {
    id: 'cloud-2',
    slug: 'multi-region-ci-cd',
    title: 'Multi-Region CI/CD Platform',
    description:
      'A GitHub Actions-based CI/CD platform that builds, tests, and deploys containerised microservices to multi-region AWS ECS clusters with zero-downtime blue-green deployments.',
    image: '/images/projects/multi-region-cicd.png',
    techStack: ['GitHub Actions', 'AWS ECS', 'Terraform', 'Docker', 'ECR', 'Route 53'],
    category: 'Cloud Projects',
    githubUrl: 'https://github.com/vikky/multi-region-cicd',
    caseStudy: null,
  },

  // ── Software Engineering Projects ──────────────────────────────────────────
  {
    id: 'se-1',
    slug: 'design-system-library',
    title: 'Design System Component Library',
    description:
      'A themeable React component library built with TypeScript and Storybook, providing a consistent design language across multiple product teams with full accessibility compliance and automated visual regression testing.',
    image: '/images/projects/design-system.png',
    techStack: ['React', 'TypeScript', 'Storybook', 'Radix UI', 'Tailwind CSS', 'Chromatic'],
    category: 'Software Engineering Projects',
    githubUrl: 'https://github.com/vikky/design-system-library',
    liveDemoUrl: 'https://design-system-demo.example.com',
    caseStudy: {
      overview:
        'Led the creation of a shared component library to eliminate UI inconsistencies across three product squads that had independently developed overlapping component sets, resulting in duplicated effort and diverging visual standards.',
      problemStatement:
        'Three product teams maintained separate, overlapping Button, Input, Modal, and Table components. Design changes had to be applied three times, bugs were fixed in one codebase but not others, and onboarding new engineers required learning three different component APIs.',
      technicalApproach:
        'Audited all three codebases and extracted a canonical component set. Built each component using Radix UI primitives for accessibility, styled with Tailwind CSS utility classes and CSS custom properties for theming. Published as an npm package with automated Chromatic visual regression checks on every pull request.',
      keyDecisions:
        'Used Radix UI primitives to inherit WAI-ARIA compliance rather than reimplementing keyboard navigation. Chose CSS custom properties over Tailwind config tokens for theming to allow runtime theme switching without a build step. Semantic versioning enforced with Changesets.',
      results:
        'Adopted by all three product teams within two months of release. Reduced component-related bug reports by 65%. New engineers reported feeling productive with the component API within their first week.',
      techStackUsed: ['React', 'TypeScript', 'Radix UI', 'Tailwind CSS', 'Storybook', 'Chromatic', 'Changesets'],
    },
  },
  {
    id: 'se-2',
    slug: 'real-time-collaboration-tool',
    title: 'Real-Time Collaboration Tool',
    description:
      'A browser-based collaborative editing tool supporting simultaneous multi-user document editing with operational transform conflict resolution, presence indicators, and persistent revision history.',
    image: '/images/projects/collab-tool.png',
    techStack: ['React', 'TypeScript', 'Node.js', 'Socket.io', 'PostgreSQL', 'Redis'],
    category: 'Software Engineering Projects',
    githubUrl: 'https://github.com/vikky/real-time-collab',
    liveDemoUrl: 'https://collab-demo.example.com',
    caseStudy: null,
  },
];
