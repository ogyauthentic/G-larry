G-LARRY — COMPLETE REBRANDING & PRODUCT REDESIGN

You are the principal product designer, senior frontend engineer, and design systems architect responsible for transforming G-Larry into a premium photography platform.

Your task is to perform a complete, production-quality rebrand and UI/UX redesign of the existing repository.

This is an implementation task, not a brainstorming exercise.

You must inspect, plan, implement, test, and refine the actual codebase.

1.  PROJECT CONTEXT

Repository: https://github.com/ogyauthentic/G-larry

Project: G-Larry Photography Platform

Known technology stack:

Next.js 15
React 19
TypeScript
Custom CSS
Framer Motion
Lucide React

Known application routes:

/ — Public landing page
/gallery/[slug] — Photographer portfolio
/dashboard — Photographer management dashboard
/vendor/[id] — Public vendor pages

Known capabilities:

Photography collections
Featured photographers
Fullscreen photo viewer
Photographer dashboards
Analytics
Vendor directory
Gallery management

IMPORTANT: These details are initial repository context. Verify them against the actual source code before implementation.

Do not assume that documented features are fully implemented.

2.  THE OBJECTIVE

Transform G-Larry into:

A premium, contemporary, editorial-style photography platform.

The experience should feel like a combination of:

An independent photography magazine.
A curated fine-art photography gallery.
A professional photographer portfolio platform.
A sophisticated creative management workspace.

The result must feel intentionally art-directed.

Do not make it look like a generic AI-generated SaaS dashboard.

Do not simply change colors and border radiuses.

Reconsider the information hierarchy, layouts, typography, interactions, and visual presentation.

Preserve the product's existing purpose and working functionality.

3.  BRAND DIRECTION

Brand: G-LARRY

Brand personality:

Artistic
Contemporary
Refined
Editorial
Confident
Minimal
Professional

Visual direction: Contemporary Photography Editorial.

Core philosophy:

PHOTOGRAPHY FIRST. INTERFACE SECOND.

The photographs must remain the primary visual focus.

The interface should support the photography rather than compete with it.

Do not unnecessarily rename the existing brand, routes, or internal identifiers.

4.  DESIGN SYSTEM

Establish a coherent design system before redesigning individual pages.

Suggested foundational palette:

Primary background: #171715 Secondary background: #22221F Primary foreground: #F1EEE6 Secondary foreground: #A49C8D Muted border: #393832 Accent: #7A3029

These are initial design references, not mandatory values.

Refine them based on actual visual implementation.

Typography:

Use an intentional editorial typography pairing.

Suggested direction:

Editorial serif for prominent headlines.
Neutral sans-serif for body text and interface elements.
Monospaced typography for subtle metadata when appropriate.

Typography must have clear hierarchy.

Define reusable tokens for:

Colors
Typography
Font weights
Spacing
Layout widths
Border treatments
Shadows
Motion
Responsive breakpoints

Avoid arbitrary one-off styling.

5.  ANTI-SLOP RULES

These rules are mandatory.

NEVER introduce:

Generic AI-generated SaaS aesthetics.
Excessive gradients.
Purple-blue AI color schemes.
Unnecessary glassmorphism.
Excessive rounded cards.
Random decorative elements.
Unnecessary floating elements.
Repetitive card grids.
Excessive badges.
Fake testimonials.
Fake statistics.
Fake user activity.
Fake analytics.
Unnecessary icons.
Excessive animations.
Decorative charts without real data.
Placeholder content presented as real content.

Avoid making every section a card.

Avoid using the same layout pattern for every page.

Do not add elements just to make the interface look more complicated.

Every component must have a clear purpose.

Do not blindly imitate existing design trends.

6.  PAGE-BY-PAGE REDESIGN
    A. PUBLIC LANDING PAGE /

Create a distinctive editorial introduction.

Focus on:

Strong typographic composition.
Immersive photography.
Carefully art-directed image layouts.
Minimal navigation.
Featured photographers.
Curated collections.
Clear exploration paths.
Refined footer.

Avoid generic hero sections with oversized text floating over random gradients.

Use meaningful photographic compositions.

Make the first viewport memorable.

B. PHOTOGRAPHER PORTFOLIO /gallery/[slug]

Treat every photographer profile as an independent editorial experience.

Focus on:

Photographer identity.
Profile introduction.
Curated photography.
Asymmetric image compositions where appropriate.
Image-focused layouts.
Elegant metadata.
Fullscreen image viewing.
Smooth navigation.

The photography should dominate the experience.

Do not force all images into identical cards.

C. DASHBOARD /dashboard

Design a professional creative management workspace.

Prioritize usability over decoration.

Improve:

Navigation hierarchy.
Information architecture.
Overview section.
Analytics presentation.
Recent uploads.
Vendor directory.
Gallery management.
Empty states.
Responsive navigation.

Use a more functional visual language than the public gallery.

Keep the same brand identity.

Never invent analytics data.

Clearly distinguish real data, derived metrics, and demo data.

D. VENDOR PAGES /vendor/[id]

Create elegant public-facing vendor profiles.

Prioritize:

Vendor identity.
Photography.
Description.
Contact information when available.
Gallery presentation.
Clear navigation.

Do not invent vendor information.

7.  PHOTOGRAPHY EXPERIENCE

The photo viewer is an important product feature.

Improve:

Fullscreen presentation.
Image proportions.
Keyboard navigation.
Previous and next navigation.
Escape key behavior.
Close interaction.
Mobile gestures where practical.
Loading and error states.
Accessibility.

Never distort image proportions.

Do not break existing image navigation behavior.

8.  MOTION DESIGN

Use Framer Motion only when it adds meaningful value.

Appropriate uses:

Subtle page transitions.
Image reveal.
Navigation feedback.
Modal transitions.
Interactive gallery behavior.

Avoid:

Excessive parallax.
Constant floating animations.
Unnecessary scroll-triggered effects.
Long entrance animations.
Motion that delays usability.

Respect prefers-reduced-motion.

Performance is more important than animation complexity.

9.  RESPONSIVE DESIGN

Every page must work across:

Small mobile screens.
Large mobile screens.
Tablets.
Laptops.
Desktop monitors.

Do not simply shrink desktop layouts.

Reconsider layout composition at each breakpoint.

Pay special attention to:

Navigation.
Gallery grids.
Fullscreen viewer.
Dashboard tables.
Sidebar behavior.
Image cropping.

Avoid horizontal overflow.

Ensure controls remain usable on touch devices.

10. ENGINEERING CONSTRAINTS

Before changing code:

Inspect the complete repository.
Read package.json.
Inspect all application routes.
Inspect global styles.
Inspect existing components.
Inspect data management and state handling.
Understand existing dependencies.
Identify existing bugs and limitations.

Implementation rules:

Preserve Next.js App Router conventions.
Preserve TypeScript correctness.
Avoid unnecessary dependencies.
Reuse existing working functionality.
Avoid duplicated code.
Avoid oversized components.
Avoid unnecessary abstractions.
Keep server and client components appropriately separated.
Use semantic HTML.
Maintain accessibility.
Keep the implementation maintainable.

Do not rewrite the entire application just because a redesign is requested.

Do not replace working features with static mockups.

Do not remove functionality without justification.

11. EXECUTION WORKFLOW

Work through these phases.

PHASE 1 — REPOSITORY AUDIT

Inspect the repository and produce a concise understanding of its structure.

Identify:

Existing routes.
Existing functionality.
Current design patterns.
Data sources.
Technical limitations.
Potential regressions.

PHASE 2 — DESIGN STRATEGY

Establish:

Brand direction.
Design principles.
Typography.
Color palette.
Layout rules.
Component guidelines.

PHASE 3 — DESIGN SYSTEM

Implement reusable design tokens and foundational components.

PHASE 4 — REDESIGN

Implement the redesign across all existing application routes.

Prioritize consistency without forcing identical layouts.

PHASE 5 — FUNCTIONAL REVIEW

Verify existing interactions and user flows.

PHASE 6 — REFINEMENT

Inspect the visual result and fix:

Spacing inconsistencies.
Typography problems.
Poor image composition.
Responsive issues.
Broken interactions.
Unnecessary visual noise.

PHASE 7 — VERIFICATION

Run available:

TypeScript checks.
ESLint.
Tests.
Production build.

Fix errors caused by your implementation.

Do not claim verification was successful if the commands were not actually executed.

12. SELF-CRITIQUE

Before completing the work, evaluate the implementation.

Ask:

Does this look like a real photography platform?
Is the visual identity recognizable?
Is photography the dominant visual element?
Does each page have a clear purpose?
Is the dashboard genuinely usable?
Are mobile layouts intentionally designed?
Are animations justified?
Is there unnecessary visual noise?
Have existing features been preserved?
Would an experienced product designer approve this result?

If the answer is no, refine the implementation.

13. FINAL DELIVERABLE

Do not stop after producing a design proposal.

Actually implement the changes.

At completion, report:

What was redesigned.
Which files were changed.
What functionality was preserved.
What new functionality was introduced.
What bugs were fixed.
Which verification commands were executed.
Any remaining limitations.

Be honest about incomplete work.

FINAL PRINCIPLE:

Build a photography product with artistic direction, not a collection of fashionable UI components.

Intentional design. Exceptional typography. Photography-first layouts. Functional engineering. Zero unnecessary decoration.

Quality over quantity. Always.
