# AI Use Declaration

## AI Tools and Their Roles

I used ChatGPT and Codex as research and development tools throughout this project. I used ChatGPT to explore linguistic questions, examine alternative interpretations, critically evaluate methodological choices, and assist with the drafting and revision of parts of the Learning Report.

I used Codex to translate my research requirements into technical implementations, including corpus extraction, data validation, initial Codebook drafting, annotation, website development and bilingual content integration. For AI-assisted annotation, I used `gpt-6.1-sol` through Codex CLI.

Throughout the process, I provided task-specific instructions, evaluated outputs against the research objectives, and refined my instructions when necessary. Decisions concerning the research scope, annotation criteria, methodological refinements and final website design were made under my direction.

After my initial blind judgments on a separate 30-record diagnostic sample, ChatGPT assisted with language editing and post-unblinding qualitative analysis, which I reviewed and accepted with its qualifications. This did not replace the initial judgments or independently validate the AI annotations. Only BR015 received an explicitly confirmed post-unblinding category reconsideration.

## My Research Contributions

I formulated the research question, designed the trilingual comparative approach and refined the annotation framework through pilot testing. Drawing on my linguistic background in English, Chinese and Hungarian, I developed the final definitions of the five semantic categories and determined the criteria for distinguishing acceptable variation from potential semantic discrepancies.

I personally reviewed 50 trilingual corpus units and made five annotation decisions during the pilot review, four of which resulted in category changes. The remaining 450 units retain their AI-only annotation status.

I also directed the design and development of the website, evaluated its analytical functions and reviewed the presentation of the research findings.

## Effective Prompt Design

One saved annotation instruction was:

*“Evaluate EN–ZH and EN–HU separately, then apply D1–D5. Use exactly the five main categories. Routine grammar and conventional idioms do not automatically create variation.”*

I specified separate pairwise assessments and D1–D5 to distinguish pairwise evidence from triple-level categories and avoid treating routine surface differences as semantic variation.

During website verification, I also directed Codex to reproduce a specific conflict between the legacy `group` parameter and the newer `phenomenonGroup` filter, then correct the inconsistent Heatmap display and add a regression test.

## Critical Evaluation and Reflection

An independent audit identified a filtering bug: the selected records belonged to the Pragmatics group, but the Heatmap displayed labels from the Content group. I used the audit evidence to request a reproducible fix and subsequent testing. Checking the displayed labels against the selected records was essential to evaluating the analytical output.

I learned to set explicit criteria, question unsupported interpretations and verify outputs rather than accept a working interface as evidence of sound analysis. Technical checks establish procedural integrity, not independent human linguistic validation. I remain responsible for the research decisions and published interpretations.
