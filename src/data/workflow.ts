import type { IconName } from './icons';
import type { Text } from '../i18n/ui';

interface Step {
  icon: IconName;
  name: Text;
  text: Text;
}

export const lead: Text = {
  en: 'I make the plan together with an agent. Others write, test and review. The last word is mine.',
  pl: 'Plan układam razem z agentem. Kolejni piszą, testują i recenzują. Ostatnie słowo należy do mnie.',
};

export const agents: (Step & { withMe?: boolean })[] = [
  {
    icon: 'plan',
    withMe: true,
    name: { en: 'Planner and me', pl: 'Planner i ja' },
    text: { en: 'we plan it together', pl: 'planujemy razem' },
  },
  {
    icon: 'code',
    name: { en: 'Builder', pl: 'Builder' },
    text: { en: 'writes the code', pl: 'pisze kod' },
  },
  { icon: 'test', name: { en: 'Tester', pl: 'Tester' }, text: { en: 'tests it', pl: 'testuje' } },
  {
    icon: 'eye',
    name: { en: 'Reviewer', pl: 'Reviewer' },
    text: { en: 'reviews it', pl: 'recenzuje' },
  },
];

export const me: Step = {
  icon: 'me',
  name: { en: 'Me', pl: 'Ja' },
  text: { en: 'I verify every change', pl: 'sprawdzam każdą zmianę' },
};

export const merge: Step = {
  icon: 'merge',
  name: { en: 'Merge', pl: 'Merge' },
  text: { en: 'only now', pl: 'dopiero teraz' },
};

export const kitTitle: Text = {
  en: 'What the agents work with',
  pl: 'Na czym pracują agenci',
};

export const kit: Step[] = [
  {
    icon: 'rules',
    name: { en: 'Rules', pl: 'Rules' },
    text: {
      en: 'One source of rules for Claude, Codex and Gemini.',
      pl: 'Jedno źródło zasad dla Claude, Codex i Gemini.',
    },
  },
  {
    icon: 'skill',
    name: { en: 'Skills', pl: 'Skills' },
    text: {
      en: 'Ready instructions for tasks that repeat.',
      pl: 'Gotowe instrukcje do zadań, które się powtarzają.',
    },
  },
  {
    icon: 'hook',
    name: { en: 'Hooks', pl: 'Hooks' },
    text: {
      en: 'They block edits to protected files.',
      pl: 'Blokują edycję chronionych plików.',
    },
  },
];
