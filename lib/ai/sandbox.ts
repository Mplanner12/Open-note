import type { NoteAction } from './types';

/**
 * Sample answers used when no AI provider is configured, or when the
 * configured one is unreachable, so every feature can be tried without a key.
 */
export function sandboxResult(action: NoteAction, content: string, language?: string): string {
  switch (action) {
    case 'suggest-tags': {
      const generalTags = ['Ideas', 'Feature', 'Refactor', 'Draft', 'Meeting', 'Task', 'Design', 'Research'];
      const count = 3 + Math.floor(Math.random() * 3);
      return JSON.stringify([...generalTags].sort(() => 0.5 - Math.random()).slice(0, count));
    }
    case 'summarize':
      return `**Key Takeaways (TL;DR):**
• Draft concerns core feature requirements or notes.
• Essential objectives are outlined for collaboration.
• Next steps and action items are flagged.
• Document updated with design suggestions.`;
    case 'autocomplete':
      return `\n\nAdditionally, the team discussed setting up a roadmap review meeting next Monday. We should review initial prototypes, gather feedback from stakeholders, and lock down the launch timeline. Please document any updates in the shared workspace.`;
    case 'translate': {
      const lang = language || 'ar';
      if (lang === 'ar') {
        return `[ترجمة آليّة] تم حفظ وتحديث الملاحظات بنجاح. يرجى مراجعة المهام المتبقية والبدء في تنفيذ الخطوات التالية بالتنسيق مع الفريق.`;
      }
      if (lang === 'az') {
        return `[Avtomatik tərcümə] Qeydlər uğurla yadda saxlanıldı və yeniləndi. Zəhmət olmasa qalan tapşırıqlara nəzər salın və növbəti addımları komanda ilə əlaqəli şəkildə yerinə yetirin.`;
      }
      return `[Automatic Translation] Notes successfully saved and updated. Please review the remaining tasks and initiate the next steps in coordination with the team.`;
    }
    case 'polish':
      return `# Meeting & Brainstorm Notes

## Overview
Brief summary of the thoughts and initial draft content provided.

## Core Concepts
- **Focus Area:** Primary subject identified in the note body.
- **Objectives:** Targeted milestones.

## Next Steps
1. Review implementation details with team members.
2. Outline specific tasks in the sprint plan.
3. Schedule a follow-up review session.`;
    case 'polish-selection':
      return `Processed content: ${content}`;
  }
}
