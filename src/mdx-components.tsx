import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Callout } from 'fumadocs-ui/components/callout';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { MDXComponents } from 'mdx/types';
import { ChatAnnotateRewindDemo } from '@/components/chat-annotate-rewind-demo';
import { CheatSheetExplorer } from '@/components/cheatsheet-explorer';
import { DesignModeDemo } from '@/components/design-mode-demo';
import { InteractiveChecklist } from '@/components/interactive-checklist';
import { LearningProgressBanner } from '@/components/learning-progress';
import { OrcaYamlGenerator } from '@/components/orca-yaml-generator';
import { PluginFinder } from '@/components/plugin-finder';
import { QuotaMixCalculator } from '@/components/quota-mix-calculator';
import { SetupWizard } from '@/components/setup-wizard';
import { WorkspaceSimulator } from '@/components/workspace-simulator';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    Callout,
    Card,
    Cards,
    Step,
    Steps,
    Tab,
    Tabs,
    WorkspaceSimulator,
    DesignModeDemo,
    CheatSheetExplorer,
    OrcaYamlGenerator,
    PluginFinder,
    SetupWizard,
    ChatAnnotateRewindDemo,
    QuotaMixCalculator,
    InteractiveChecklist,
    LearningProgressBanner,
    ...components,
  };
}

export function useMDXComponents(components?: MDXComponents): MDXComponents {
  return getMDXComponents(components);
}
