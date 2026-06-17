# Design Guidelines: Muhasebe ve Finansal Hesaplama Platformu

## Design Approach

**Selected System**: Material Design principles adapted for financial/accounting applications
**Rationale**: Information-dense utility application requiring clear hierarchy, professional credibility, and efficient data presentation. Inspired by professional tools like QuickBooks, Xero, and modern financial dashboards.

## Core Design Principles

1. **Professional Trust**: Clean, authoritative aesthetic appropriate for financial services
2. **Data Clarity**: Prioritize readability of numbers, calculations, and results
3. **Efficient Workflows**: Minimize steps from search to calculation to result
4. **Scannable Hierarchy**: Clear visual distinction between sections and data types

## Typography System

**Primary Font**: Inter or Roboto (Google Fonts)

- Headlines (H1): 32px/700 weight
- Section Headers (H2): 24px/600 weight
- Subsections (H3): 18px/600 weight
- Body Text: 16px/400 weight
- Calculation Labels: 14px/500 weight
- Calculation Results: 20px/700 weight (emphasized)
- Small Text/Captions: 13px/400 weight

**Number Display Font**: Tabular figures enabled for all numerical data

## Layout System

**Spacing Scale**: Tailwind units of 2, 4, 6, 8, 12, 16 (p-2, m-4, gap-6, etc.)

- Tight spacing (2-4): Within calculation forms, related data
- Medium spacing (6-8): Between form sections, card padding
- Loose spacing (12-16): Between major page sections, page margins

**Container Strategy**:

- Max-width: 1280px for main content
- Admin dashboard: Full-width with internal max-w-7xl
- Calculation forms: max-w-2xl centered
- Blog posts: max-w-prose for readability

**Grid Patterns**:

- Homepage categories: 3-column grid (lg:grid-cols-3)
- Recent calculations: 2-column grid (md:grid-cols-2)
- Admin tables: Full-width responsive tables
- Mobile: Always single column stack

## Component Library

### Header

- Fixed position with subtle shadow
- Logo left, navigation center, admin button right
- Search bar prominent in header (expandable on mobile)
- Blog and İletişim links in main nav

### Search Component

- Large search bar with voice input button
- Live AJAX results dropdown appearing below
- Results categorized: Hesaplamalar / Blog Yazıları
- Microphone icon for voice search

### Homepage Layout

1. **Hero Search Section** (py-12): Full-width search bar, quick category buttons below
2. **Recent Calculations** (py-16): 2-3 column grid of calculation cards
3. **Categories Section** (py-16): Icon + title cards in 3-column grid
4. **Blog Preview** (py-16): Featured post + 2 recent posts in sidebar

### Calculation Cards

- Clean white cards with subtle border
- Icon/emoji indicator for calculation type
- Title (18px/600), brief description (14px)
- "Hesapla" CTA button
- Hover: Slight elevation increase

### Calculation Detail Page

**Left Column (2/3 width)**:

- Calculation title with breadcrumb
- Input form with clear labels
- Large "Hesapla" button
- Results section with emphasized numbers
- Yevmiye Maddesi table (accounting entries)
- Detailed explanation section

**Right Sidebar (1/3 width)**:

- Action buttons: Print, Email, Share (social icons)
- Related calculations
- Category navigation

### Blog Pages

- Standard article layout with max-w-prose
- Featured image at top
- SEO meta visible in admin only
- Right sidebar: İlgili Yazılar section
- Author info and date below title

### Contact Page (3 sections horizontal)

1. Contact info with icons (1/3)
2. Contact form (1/3)
3. Map placeholder (1/3)

### Admin Dashboard

- Sidebar navigation (fixed left, 240px)
- Main content area with stats cards (4-column grid)
- Tables with alternating row backgrounds
- CRUD forms in modals or dedicated pages
- Clear action buttons (Ekle, Düzenle, Sil)

### Footer

- 4-column layout: About, Quick Links, Blog, Contact
- Social media icons
- Copyright centered below

## Form Design

- Clear label above each input
- Input height: h-12 (48px)
- Border radius: rounded-md
- Focus states with border emphasis
- Help text below inputs when needed
- Grouped related inputs together
- Calculation results in bordered highlight box

## Interaction Patterns

- Minimal animations: Subtle hover states on cards/buttons
- Loading states for AJAX search
- Success/error toast notifications
- Modal overlays for quick actions
- Smooth scroll to results after calculation

## Images

**Hero Section**: NO large hero image
**Calculation Icons**: Use Material Icons via CDN for calculation type indicators
**Blog Posts**: Include featured image at top of each post (16:9 aspect ratio)
**Contact Map**: Embedded map placeholder or static map image
**Dashboard**: Icon-based stats cards, no decorative imagery

## Mobile Considerations

- Collapsible hamburger menu
- Full-width search on mobile
- Stack all multi-column layouts
- Touch-friendly button sizes (min 44px)
- Calculation forms remain single column
- Fixed bottom CTA bar for calculation pages
