// Re-export all components for easier imports
// Components barrel file - import directly from individual files for better tree-shaking
// This file is kept for documentation purposes

// Layout
export * from './Layout';
export * from './AdminLayout';
export * from './EmptyState';
export * from './StatCard';
export * from './PageHeader';
export * from './ConfirmDialog';

// Animations
export * from './AnimatedButton';
export * from './AnimatedCard';
export * from './AnimatedSection';

// Hero
export * from './Hero';

// SEO - Note: Using renamed exports due to naming conflicts
export { SEO as BasicSEO } from './SEO';
export {
  SEO as HelmetSEO,
  HomePageSEO,
  ArticleSEO,
  CalculatorSEO,
  ContactSEO,
  Breadcrumb,
} from './EnhancedSEO';
export { default as SEOAnalyzer } from './SEOAnalyzer';

// Editors
export * from './BlockEditor';
export * from './RichTextEditor';
export * from './TiptapEditor';
export * from './CalculationResultEditor';
export * from './AnimatedCounter';

// Calculator
export * from './CustomHtmlCalculator';

// Utilities
export * from './CookieConsent';
export * from './LazyImage';
export * from './LazyLoading';
export * from './ProtectedRoute';
export * from './ShareCard';
export * from './VirtualScroll';

// Updates
export * from './UpdateBanner';
export * from './UpdateModal';
export * from './UpdateProgress';
export * from './UpdateStatus';

// Search
export * from './Search/BlogSearchBar';
export * from './Search/SearchBar';
export * from './Search';
export { VoiceWaveform, GradientVoiceButton, VoiceStatusIndicator } from './Search/VoiceWaveform';

// Error Handling
export * from './ErrorBoundary';

// Mobile Components
export { PullToRefreshWrapper } from './PullToRefreshWrapper';

// UI components
export * from './ui/accordion';
export * from './ui/alert-dialog';
export * from './ui/alert';
export * from './ui/aspect-ratio';
