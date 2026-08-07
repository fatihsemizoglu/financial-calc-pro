# StandardHero Component

A comprehensive, reusable hero section component for FinancialCalcPro with 2025 modern design trends.

## Features

- 🎨 **Animated Gradient Backgrounds** with blue-indigo-purple tones
- 🔄 **Floating Geometric Shapes** with realistic bounce animations
- 💰 **Floating Financial Icons** (Calculator, TrendingUp, Shield)
- ⭕ **Concentric Spinning Rings** with different speeds
- ✨ **Particle Effects** with twinkling animations
- 💎 **Glass Morphism Cards** with 3D hover effects
- 🎭 **Enhanced Typography** with gradient text effects
- 🚀 **Animated Buttons** with blur backgrounds
- 📱 **Responsive Design** for all screen sizes
- ⚡ **Performance Optimized** with reduced motion support

## Usage

### Basic Usage

```tsx
import StandardHero from '@/components/StandardHero';

<StandardHero
  title="Your Amazing Title"
  subtitle="Your compelling subtitle here"
  description="Optional detailed description"
  showValueProps={true}
  showSearch={false}
  backgroundVariant="light"
  primaryButton={{
    text: 'Get Started',
    href: '/get-started',
    icon: Calculator,
  }}
  secondaryButton={{
    text: 'Learn More',
    href: '/learn-more',
    icon: ArrowRight,
  }}
/>;
```

### Props

| Prop                | Type                | Default     | Description                        |
| ------------------- | ------------------- | ----------- | ---------------------------------- |
| `title`             | `string`            | Required    | Main heading text                  |
| `subtitle`          | `string`            | Required    | Subtitle/description text          |
| `description`       | `string`            | `undefined` | Optional detailed description      |
| `showValueProps`    | `boolean`           | `true`      | Show the 4 value proposition cards |
| `showSearch`        | `boolean`           | `false`     | Show search functionality          |
| `primaryButton`     | `ButtonConfig`      | `undefined` | Primary action button config       |
| `secondaryButton`   | `ButtonConfig`      | `undefined` | Secondary action button config     |
| `backgroundVariant` | `'light' \| 'dark'` | `'light'`   | Background color scheme            |
| `className`         | `string`            | `''`        | Additional CSS classes             |

### ButtonConfig Interface

```typescript
interface ButtonConfig {
  text: string;
  href: string;
  icon?: React.ComponentType<any>;
}
```

## CSS Utility Classes

### Background Variants

```css
/* Standard light background */
.hero-section-bg

/* Standard dark background */
.hero-section-bg-dark

/* Financial themed background */
.hero-financial

/* Tech themed background */
.hero-tech

/* Business themed background */
.hero-business
```

### Content Positioning

```css
/* Center aligned content */
.hero-content-center

/* Left aligned content */
.hero-content-left
```

### Enhanced Components

```css
/* Glass morphism cards */
.hero-card

/* Floating icon containers */
.hero-icon-float

/* Enhanced primary buttons */
.hero-button-primary
```

## Value Proposition Cards

The component includes 4 pre-configured value proposition cards:

1. **Güvenilir (Reliable)** - Blue theme with Shield icon
2. **Hızlı (Fast)** - Purple theme with Zap icon
3. **Şeffaf (Transparent)** - Green theme with Eye icon
4. **Ücretsiz (Free)** - Orange theme with Users icon

Each card includes:

- Animated icons with hover effects
- Color-coded themes
- Metric displays
- Glass morphism styling
- 3D hover animations

## Background Elements

### Animated Components

- **Floating Shapes**: Bouncing gradient circles
- **Concentric Rings**: Rotating border circles
- **Financial Icons**: Calculator, TrendingUp, Shield
- **Particle Effects**: Twinkling dots
- **Gradient Overlays**: Multi-color gradients

### Animation Performance

- Uses `transform` and `opacity` for smooth 60fps animations
- Respects `prefers-reduced-motion` for accessibility
- Optimized with hardware acceleration
- Staggered animation delays for visual appeal

## Theme Variants

### Light Theme (`backgroundVariant="light"`)

- Light gradient backgrounds (blue-50 to purple-50)
- Dark text with gradient headings
- Glass morphism with white/transparent backgrounds
- Blue/purple icon themes

### Dark Theme (`backgroundVariant="dark"`)

- Dark gradient backgrounds (blue-600 to purple-700)
- White text with enhanced contrast
- Glass morphism with dark/transparent backgrounds
- White icon themes

## Examples

### Financial Services Hero

```tsx
<StandardHero
  title="Finansal Hesaplamalar Artık Çok Kolay!"
  subtitle="Profesyonel finansal hesaplamalarınızı saniyeler içinde yapın"
  description="Güvenilir, hızlı ve şeffaf çözümler sunuyoruz"
  backgroundVariant="light"
  primaryButton={{
    text: 'Hemen Başla',
    href: '/kategori/krediler',
    icon: Calculator,
  }}
  secondaryButton={{
    text: 'İletişime Geç',
    href: '/iletisim',
    icon: Phone,
  }}
/>
```

### Dark Theme Hero

```tsx
<StandardHero
  title="Gelişmiş Finansal Araçlar"
  subtitle="Modern teknoloji ile güçlendirilmiş hesaplama platformu"
  backgroundVariant="dark"
  showValueProps={true}
  className="min-h-screen"
/>
```

## Integration with Existing Pages

### Replacing Existing Hero Sections

```tsx
// Before - Manual hero section
<section className="py-24 bg-gradient-to-r from-blue-600 to-purple-700">
  {/* Complex manual styling */}
</section>

// After - StandardHero component
<StandardHero
  title="Your Title"
  subtitle="Your subtitle"
  backgroundVariant="dark"
  showValueProps={true}
/>
```

## Performance Considerations

- **Lazy Loading**: Background animations pause when not visible
- **Reduced Motion**: Respects user accessibility preferences
- **Hardware Acceleration**: Uses CSS transforms for smooth animations
- **Optimized Assets**: Minimal DOM elements for particle effects
- **Mobile Optimized**: Reduced animations on smaller screens

## Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ⚠️ IE 11 (limited support)

## Accessibility

- **ARIA Labels**: Proper semantic markup
- **Keyboard Navigation**: Full keyboard support
- **Screen Readers**: Optimized for assistive technologies
- **Color Contrast**: WCAG 2.1 AA compliant
- **Motion Sensitivity**: Respects prefers-reduced-motion

## Customization

### Custom Animations

```css
/* Override default animations */
.hero-custom-animation {
  animation: customFloat 6s ease-in-out infinite;
}

@keyframes customFloat {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  33% {
    transform: translateY(-10px) rotate(1deg);
  }
  66% {
    transform: translateY(-5px) rotate(-1deg);
  }
}
```

### Custom Color Schemes

```css
/* Custom color variables */
:root {
  --hero-primary: #your-color;
  --hero-secondary: #your-color;
  --hero-accent: #your-color;
}
```

## Best Practices

1. **Use Semantic HTML**: Maintain proper heading hierarchy
2. **Optimize Images**: Use WebP format for background images
3. **Test Animations**: Verify performance on lower-end devices
4. **Mobile First**: Design for mobile, enhance for desktop
5. **Accessibility**: Always test with screen readers
6. **Loading States**: Consider skeleton screens for slow connections

## Troubleshooting

### Common Issues

**Animations not smooth?**

- Check if `transform` properties are being used
- Verify hardware acceleration is enabled
- Test on actual devices, not just browser dev tools

**Icons not appearing?**

- Verify icon imports are correct
- Check if icon components accept `className` prop
- Ensure icons are properly sized

**Background not showing?**

- Check z-index values
- Verify CSS specificity isn't being overridden
- Test with browser dev tools

### Performance Issues

**High CPU usage?**

- Reduce number of particle effects
- Lower blur intensity on background elements
- Disable animations on low-end devices

**Layout shifts?**

- Set explicit dimensions for dynamic content
- Use `transform` instead of changing layout properties
- Implement proper loading states

---

_Last updated: 2025-01-19_
_Version: 1.0.0_
