import { ResearchSection } from '@/types/content';

export const research: ResearchSection = {
  summary:
    'My research sits at the intersection of machine learning and ethics, with a focus on how bias and unfairness propagate through modern ML pipelines — particularly self-supervised and contrastive learning paradigms. I am interested in developing theoretical frameworks and practical tools that make AI systems more trustworthy, accountable, and equitable.',
  currentWork:
    'My MSc thesis investigates fairness constraints for contrastive learning, examining how protected attribute information influences the learned representation space in SimCLR-style pretraining and proposing constraint mechanisms that preserve downstream predictive performance while reducing demographic disparity in embedding geometry.',
  interests: [
    'Fairness Constraints for Contrastive Learning',
    'Responsible AI',
    'Trustworthy ML',
    'AI Governance',
    'Representation Bias in Self-Supervised Models',
    'Algorithmic Accountability',
    'Equitable AI Systems',
  ],
  publications: [
    {
      title:
        'Towards Fair Representations in Contrastive Self-Supervised Learning: A Survey of Fairness Constraints',
      venue: 'Workshop on Trustworthy and Responsible AI, NeurIPS',
      date: 'December 2024',
      url: undefined,
      type: 'publication',
    },
  ],
  presentations: [
    {
      title:
        'Fairness in the Embedding Space: How Contrastive Pretraining Amplifies Protected Attribute Bias',
      venue: 'MSc Research Symposium, Department of Computer Science',
      date: 'May 2025',
      url: undefined,
      type: 'presentation',
    },
    {
      title: 'Responsible AI by Design: Moving Governance from Policy to Practice',
      venue: 'Women in AI & Data Science Community Meetup',
      date: 'February 2025',
      url: 'https://vikky.substack.com/p/responsible-ai-by-design',
      type: 'presentation',
    },
  ],
};
