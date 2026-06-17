# Admin Sidebar Navigation Guide

## Overview

The admin sidebar provides comprehensive navigation for the FinancialCalcPro management panel. It features a responsive design, accessibility enhancements, and intuitive visual organization.

## Navigation Structure

### Main Menu Items

| Item            | Route                    | Icon              | Description                           |
| --------------- | ------------------------ | ----------------- | ------------------------------------- |
| Dashboard       | `/admin/dashboard`       | `LayoutDashboard` | Main statistics and activity overview |
| Kategoriler     | `/admin/kategoriler`     | `FolderTree`      | Manage calculator categories          |
| Hesaplamalar    | `/admin/hesaplamalar`    | `Calculator`      | Create and edit calculators           |
| Blog            | `/admin/blog`            | `FileText`        | Blog post management                  |
| Yorumlar        | `/admin/yorumlar`        | `MessageSquare`   | Review and moderate comments          |
| Mesajlar        | `/admin/mesajlar`        | `Mail`            | Contact form messages                 |
| Medya           | `/admin/medya`           | `Image`           | Image and file management             |
| İstatistikler   | `/admin/trafik`          | `BarChart3`       | Traffic and analytics                 |
| Kullanıcılar    | `/admin/kullanicilar`    | `Users`           | User account management               |
| Aktivite Logu   | `/admin/aktivite-logu`   | `Activity`        | Admin action history                  |
| İçerik Planlama | `/admin/icerik-planlama` | `CalendarDays`    | Scheduled content calendar            |
| Silinenler      | `/admin/silinenler`      | `Trash2`          | Recover deleted items                 |
| Ayarlar         | `/admin/tema`            | `Palette`         | Theme, SEO, and site settings         |

## Features

### 1. Responsive Design

- **Desktop**: Fixed sidebar with full menu visible
- **Tablet/Mobile**: Collapsible sidebar with overlay
- Smooth transitions between states
- Touch-friendly on mobile devices

### 2. Visual Hierarchy

Each menu item includes:

- **Gradient icon background** with category-specific colors
- **Title** - Main action name
- **Description** - Sub-text for quick context
- **Chevron indicator** - Shows active state on hover

Color Scheme:

- Dashboard: Blue → Indigo
- Categories: Emerald → Teal
- Calculations: Violet → Purple
- Blog: Indigo → Blue
- Comments: Amber → Orange
- Messages: Rose → Pink
- Media: Cyan → Blue
- Statistics: Emerald → Green
- Users: Blue → Cyan
- Activity: Teal → Cyan
- Content Schedule: Indigo → Purple
- Deleted Items: Red → Rose
- Settings: Violet → Indigo

### 3. Active State Indication

- Active menu item shows full gradient background
- Chevron becomes visible on hover
- Smooth transitions between states
- Current page indication in breadcrumb

### 4. Accessibility Features

- **ARIA labels**: `aria-label="Ana yönetim menüsü"`
- **Semantic navigation**: `<nav>` element with proper role
- **Keyboard navigation**: Tab and arrow key support
- **Current page indicator**: `aria-current="page"`
- **Breadcrumb navigation**: Shows page path for clarity
- **Color not the only indicator** - Uses icons and text as well

### 5. Breadcrumb Navigation

Located on each admin page, showing:

- Home icon (link to dashboard)
- Page hierarchy path
- Current page location highlighted
- One-click navigation to parent pages

## Implementation Details

### Sidebar Component

**File**: `client/src/components/admin/AdminSidebar.tsx`

Features:

- Type-safe menu item definitions
- Dynamic color schemes
- Real-time active state detection
- Mobile overlay management
- Bottom sticky footer (Go to Site, Logout)

### Breadcrumb Component

**File**: `client/src/components/admin/AdminBreadcrumb.tsx`

Features:

- Automatic path-to-breadcrumb mapping
- Semantic HTML structure
- ARIA-aware implementation
- Turkish language labels

### Layout Integration

**File**: `client/src/components/AdminLayout.tsx`

Flow:

```
AdminLayout
├── AdminSidebar (responsive navigation)
├── AdminHeader (top bar with controls)
├── AdminBreadcrumb (page path indicator)
└── {children} (page content)
```

## Adding New Menu Items

### 1. Define Menu Item

Edit `client/src/components/admin/AdminSidebar.tsx`:

```typescript
{
  title: "Nova Página",
  href: "/admin/nova-pagina",
  icon: SomeIcon,
  description: "Descrição da página",
  colorScheme: {
    gradientFrom: "from-green-600",
    gradientTo: "to-emerald-600",
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    textColor: "text-green-600",
    borderColor: "border-green-200",
    activeBg: "bg-green-50",
  },
}
```

### 2. Create Page Component

Create file: `client/src/pages/admin/NovaPagina.tsx`

```typescript
export default function NovaPagina() {
  return (
    <div>
      {/* Your page content */}
    </div>
  );
}
```

### 3. Add Route

Edit `client/src/App.tsx`:

```typescript
const AdminNovaPagina = React.lazy(() => import("@/pages/admin/NovaPagina"));

// In AdminRouter:
<Route path="/admin/nova-pagina" component={AdminNovaPagina} />
```

### 4. Update Breadcrumb

Edit `client/src/components/admin/AdminBreadcrumb.tsx`:

```typescript
const breadcrumbMap: Record<string, BreadcrumbItem[]> = {
  '/admin/nova-pagina': [
    { label: 'Yönetim Paneli', href: '/admin/dashboard' },
    { label: 'Nova Página' },
  ],
  // ... other items
};
```

## Keyboard Navigation

| Key         | Action                           |
| ----------- | -------------------------------- |
| `Tab`       | Navigate between menu items      |
| `Shift+Tab` | Navigate backwards               |
| `Enter`     | Activate menu item               |
| `Esc`       | Close mobile sidebar             |
| `Alt+D`     | Go to Dashboard (future feature) |

## Mobile Considerations

### Responsive Breakpoints

- **Mobile** (<768px): Collapsed sidebar, tap to open
- **Tablet** (768px-1024px): Collapsible but visible by default
- **Desktop** (>1024px): Always visible, fixed width

### Touch Interactions

- Tap menu item to navigate
- Tap overlay to close sidebar
- Smooth animations (300ms duration)
- No hover states on touch devices

## Styling System

### Color Naming Convention

- `gradientFrom`: Starting color of gradient
- `gradientTo`: Ending color of gradient
- `iconBg`: Background color for icon container
- `iconColor`: Icon color in inactive state
- `textColor`: Text color in inactive state
- `borderColor`: Border color for visual accent
- `activeBg`: Background when menu item is active

### Active States

- Full gradient background applied
- Text color becomes white
- Icon gets semi-transparent white background
- Adds drop shadow for depth
- Chevron becomes visible

### Hover States

- Slide effect (translate-x-1)
- Background opacity change
- Chevron fades in
- Smooth 200ms transition

## Accessibility Checklist

- [x] Semantic HTML navigation
- [x] Proper ARIA labels
- [x] Current page indication
- [x] Keyboard navigation support
- [x] Color contrast ratios (WCAG AA compliant)
- [x] Focus indicators visible
- [x] Screen reader friendly
- [x] Mobile touch targets (≥44px)
- [x] Breadcrumb navigation
- [x] Skip links (future enhancement)

## Troubleshooting

### Issue: Active menu item not highlighting

**Solution**: Check that route path in menu item exactly matches the page route

### Issue: Breadcrumb not showing

**Solution**: Verify the location path is in the `breadcrumbMap` object

### Issue: Mobile sidebar not closing

**Solution**: Ensure `onCloseSidebar` callback is passed and triggered on navigation

### Issue: Colors look different

**Solution**: Check Tailwind CSS configuration for color definitions

## Future Enhancements

1. **Collapsible Sections**: Group related menu items
2. **Keyboard Shortcuts**: Quick access with shortcuts (e.g., Ctrl+K search)
3. **Search/Filter**: Find menu items quickly
4. **Permission-Based Hiding**: Show/hide items based on user role
5. **Favorites**: Star frequently used pages
6. **Custom Ordering**: Drag-to-reorder for personalized experience
7. **Dark Mode**: Full dark/light theme support
8. **Analytics**: Track which menu items are most used
9. **Smart Suggestions**: Recommend related menu items
10. **Notification Badges**: Show pending counts on menu items

## Performance Notes

- Sidebar uses React memo to prevent unnecessary re-renders
- Menu items are statically defined (no runtime computation)
- CSS transitions use transform for GPU acceleration
- Responsive behavior uses CSS media queries (no JS)
- Image assets are kept minimal (using Lucide icons)

## Related Files

- Router configuration: `client/src/App.tsx`
- Admin page components: `client/src/pages/admin/`
- UI components: `client/src/components/ui/`
- Tailwind configuration: `tailwind.config.ts`
