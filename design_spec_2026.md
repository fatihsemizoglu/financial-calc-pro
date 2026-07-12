# FinancialCalcPro 2026 Homepage Redesign - Design Specification

## Document Overview

| Attribute           | Value                                      |
| ------------------- | ------------------------------------------ |
| **Version**         | 1.0                                        |
| **Date**            | January 2026                               |
| **Status**          | Draft                                      |
| **Authors**         | Design Team                                |
| **Target Platform** | Web (React + TypeScript + Tailwind CSS v4) |

---

## 1. Visual Design System

### 1.1 Color Palette

The 2026 design system introduces a "Deep Space" color foundation with electric coral accents, creating a sophisticated financial platform aesthetic that conveys trust, innovation, and clarity.

#### Primary Colors (Deep Space Foundation)

| Color Name  | CSS Variable          | Hex Value | HSL              | RGB          |
| ----------- | --------------------- | --------- | ---------------- | ------------ |
| Void Black  | `--color-void`        | `#0a0e27` | `240°, 50%, 8%`  | `10, 14, 39` |
| Nebula Blue | `--color-nebula`      | `#1a1f4d` | `238°, 45%, 20%` | `26, 31, 77` |
| Deep Indigo | `--color-deep-indigo` | `#2d3561` | `232°, 37%, 28%` | `45, 53, 97` |
| Cosmic Navy | `--color-cosmic`      | `#1e2548` | `228°, 40%, 20%` | `30, 37, 72` |

#### Accent Colors (Electric Coral)

| Color Name     | CSS Variable         | Hex Value | HSL               | RGB             |
| -------------- | -------------------- | --------- | ----------------- | --------------- |
| Electric Coral | `--color-coral`      | `#ff6b6b` | `0°, 100%, 67%`   | `255, 107, 107` |
| Soft Coral     | `--color-coral-soft` | `#ff8e8e` | `0°, 100%, 75%`   | `255, 142, 142` |
| Coral Glow     | `--color-coral-glow` | `#ff9a9e` | `351°, 100%, 80%` | `255, 154, 158` |

#### Semantic Colors

| Color Name    | CSS Variable      | Hex Value | Usage                                |
| ------------- | ----------------- | --------- | ------------------------------------ |
| Success Green | `--color-success` | `#10b981` | Positive calculations, confirmations |
| Warning Amber | `--color-warning` | `#f59e0b` | Alerts, important notices            |
| Error Red     | `--color-error`   | `#ef4444` | Validation errors, critical alerts   |
| Info Blue     | `--color-info`    | `#3b82f6` | Information, tooltips                |

#### Functional Gradients

```css
--gradient-cosmic: linear-gradient(
  135deg,
  var(--color-void) 0%,
  var(--color-nebula) 50%,
  var(--color-deep-indigo) 100%
);

--gradient-coral-fire: linear-gradient(135deg, var(--color-coral) 0%, var(--color-coral-glow) 100%);

--gradient-glass: linear-gradient(
  180deg,
  rgba(255, 255, 255, 0.1) 0%,
  rgba(255, 255, 255, 0.05) 100%
);

--gradient-hero: linear-gradient(
  135deg,
  var(--color-void) 0%,
  var(--color-nebula) 40%,
  rgba(255, 107, 107, 0.15) 100%
);
```

### 1.2 Typography

The 2026 typography system leverages variable fonts to enable kinetic animations that respond to user interactions and scroll behavior, creating a dynamic reading experience.

#### Primary Typeface: Inter Variable

**Recommendation**: Use Inter Variable for its extensive weight range (100-900) and width variations, enabling smooth kinetic typography animations.

| Property               | Value                                   | CSS Variable                         |
| ---------------------- | --------------------------------------- | ------------------------------------ |
| Font Family            | `Inter Variable, system-ui, sans-serif` | `--font-primary`                     |
| Font Weights Available | 100-900 (variable)                      | `--weight-thin` to `--weight-black`  |
| Default Weight         | 400                                     | `--weight-normal`                    |
| Heading Weights        | 600-700                                 | `--weight-semibold`, `--weight-bold` |
| Display Weight Range   | 300-700 (kinetic)                       | N/A                                  |

#### Secondary Typeface: Plus Jakarta Sans

**Alternative**: Plus Jakarta Sans for a more distinctive personality with unique geometric characteristics.

| Property      | Value                                    | Usage           |
| ------------- | ---------------------------------------- | --------------- |
| Font Family   | `Plus Jakarta Sans Variable, sans-serif` | Headlines, CTAs |
| Weights       | 400-800 (variable)                       | Display text    |
| Variable Axes | `wght`, `CASL`, `CRSV`                   | Kinetic effects |

#### Type Scale

| Level      | Font Size       | Line Height | Letter Spacing | CSS Variable        |
| ---------- | --------------- | ----------- | -------------- | ------------------- |
| Display XL | 4.5rem (72px)   | 1.1         | -0.02em        | `--text-display-xl` |
| Display LG | 3.75rem (60px)  | 1.1         | -0.02em        | `--text-display-lg` |
| Display MD | 3rem (48px)     | 1.15        | -0.01em        | `--text-display-md` |
| Heading XL | 2.25rem (36px)  | 1.2         | -0.01em        | `--text-heading-xl` |
| Heading LG | 1.875rem (30px) | 1.25        | 0              | `--text-heading-lg` |
| Heading MD | 1.5rem (24px)   | 1.3         | 0              | `--text-heading-md` |
| Body LG    | 1.125rem (18px) | 1.6         | 0              | `--text-body-lg`    |
| Body MD    | 1rem (16px)     | 1.6         | 0              | `--text-body-md`    |
| Body SM    | 0.875rem (14px) | 1.5         | 0.01em         | `--text-body-sm`    |
| Caption    | 0.75rem (12px)  | 1.4         | 0.02em         | `--text-caption`    |

#### Kinetic Typography Examples

```css
/* Weight animation on hover */
.kinetic-heading {
  font-variation-settings: 'wght' var(--weight-normal);
  transition: font-variation-settings 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.kinetic-heading:hover {
  font-variation-settings: 'wght' 700;
}

/* Width animation for emphasis */
.kinetic-text {
  font-variation-settings: 'wdth' 100;
  transition: font-variation-settings 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.kinetic-text:focus {
  font-variation-settings: 'wdth' 110;
}
```

### 1.3 Spacing System

The 2026 spacing system implements an 8pt grid with responsive tokens that scale proportionally across breakpoints.

#### Base Spacing Scale

| Token         | Pixels | Rem    | Usage                           |
| ------------- | ------ | ------ | ------------------------------- |
| `--space-0`   | 0px    | 0      | Reset                           |
| `--space-px`  | 1px    | 0.0625 | Hairline borders                |
| `--space-0.5` | 2px    | 0.125  | Tight spacing                   |
| `--space-1`   | 4px    | 0.25   | Icon padding                    |
| `--space-1.5` | 6px    | 0.375  | Small gaps                      |
| `--space-2`   | 8px    | 0.5    | Base unit, button padding       |
| `--space-3`   | 12px   | 0.75   | Inline spacing                  |
| `--space-4`   | 16px   | 1      | Paragraph spacing, card padding |
| `--space-5`   | 20px   | 1.25   | Section gaps                    |
| `--space-6`   | 24px   | 1.5    | Component spacing               |
| `--space-8`   | 32px   | 2      | Section padding                 |
| `--space-10`  | 40px   | 2.5    | Large gaps                      |
| `--space-12`  | 48px   | 3      | Hero section                    |
| `--space-16`  | 64px   | 4      | Section margins                 |
| `--space-20`  | 80px   | 5      | Major sections                  |
| `--space-24`  | 96px   | 6      | Page sections                   |
| `--space-32`  | 128px  | 8      | Hero margins                    |

#### Responsive Spacing Tokens

```css
:root {
  /* Mobile (default) */
  --space-section: var(--space-12);
  --space-card: var(--space-4);
  --space-container: var(--space-6);

  /* Tablet */
  @media (min-width: 768px) {
    --space-section: var(--space-16);
    --space-card: var(--space-6);
    --space-container: var(--space-8);
  }

  /* Desktop */
  @media (min-width: 1024px) {
    --space-section: var(--space-24);
    --space-card: var(--space-8);
    --space-container: var(--space-12);
  }
}
```

### 1.4 Glassmorphism 2.0

The Glassmorphism 2.0 specification defines a sophisticated glass effect with dynamic ambient lighting, subtle borders, and depth layers.

#### Glass Effect Base

```css
.glass {
  background: rgba(26, 31, 77, 0.4);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow:
    0 4px 24px -1px rgba(0, 0, 0, 0.2),
    0 0 0 1px rgba(255, 255, 255, 0.02) inset;
}
```

#### Glass Intensity Levels

| Level             | Blur | Opacity | Border                              | Usage               |
| ----------------- | ---- | ------- | ----------------------------------- | ------------------- |
| `--glass-subtle`  | 8px  | 0.2     | 1px solid rgba(255, 255, 255, 0.04) | Background elements |
| `--glass-medium`  | 16px | 0.35    | 1px solid rgba(255, 255, 255, 0.06) | Cards, panels       |
| `--glass-strong`  | 24px | 0.5     | 1px solid rgba(255, 255, 255, 0.08) | Overlays, modals    |
| `--glass-popover` | 32px | 0.6     | 1px solid rgba(255, 255, 255, 0.1)  | Dropdowns, tooltips |

#### Dynamic Ambient Lighting

```css
.ambient-glass {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, rgba(255, 107, 107, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%);
}

.ambient-glass::before {
  content: '';
  position: absolute;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle at 30% 20%, rgba(255, 107, 107, 0.15) 0%, transparent 50%);
  animation: ambient-move 15s ease-in-out infinite;
}

.ambient-glass::after {
  content: '';
  position: absolute;
  inset: 0;
  backdrop-filter: blur(20px);
  border-radius: inherit;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

@keyframes ambient-move {
  0%,
  100% {
    transform: translate(-10%, -10%) rotate(0deg);
  }
  50% {
    transform: translate(10%, 10%) rotate(180deg);
  }
}
```

#### Border Treatments

```css
/* Inner glow border */
.glass-border-inner {
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.02) inset,
    0 0 20px rgba(255, 107, 107, 0.05) inset;
}

/* Gradient border */
.glass-border-gradient {
  border: double 1px transparent;
  background-image:
    linear-gradient(var(--color-nebula), var(--color-nebula)),
    linear-gradient(135deg, var(--color-coral), var(--color-coral-soft));
  background-origin: border-box;
  background-clip: padding-box, border-box;
}
```

---

## 2. 3D Depth & Parallax System

### 2.1 Layer Structure

The 2026 design implements a comprehensive z-index hierarchy for creating spatial depth, with each layer serving a specific purpose in the visual stacking order.

#### Z-Index Hierarchy

| Layer              | z-index Range | Purpose                             | Examples                              |
| ------------------ | ------------- | ----------------------------------- | ------------------------------------- |
| **Background**     | -10 to -1     | Background visuals, gradient meshes | Hero gradient, decorative elements    |
| **Far Background** | 0-9           | Distant parallax layers             | Floating orbs, distant particles      |
| **Mid Background** | 10-19         | Secondary parallax elements         | Decorative shapes, pattern overlays   |
| **Base**           | 20-29         | Primary content containers          | Section backgrounds                   |
| **Content**        | 30-49         | Main interactive components         | Cards, calculator inputs              |
| **Floating**       | 50-69         | Hover effects, tooltips             | Hover cards, dropdown menus           |
| **Overlay**        | 70-89         | Modal backdrops, loading states     | Modal backgrounds, loading screens    |
| **Modal**          | 90-99         | Dialogs, popovers                   | Confirmation dialogs, settings panels |
| **Priority**       | 100+          | Critical UI elements                | Toast notifications, urgent alerts    |

#### Layer Implementation

```css
.layer-background {
  z-index: var(--z-bg);
}
.layer-far {
  z-index: var(--z-far);
}
.layer-mid {
  z-index: var(--z-mid);
}
.layer-base {
  z-index: var(--z-base);
}
.layer-content {
  z-index: var(--z-content);
}
.layer-floating {
  z-index: var(--z-floating);
}
.layer-overlay {
  z-index: var(--z-overlay);
}
.layer-modal {
  z-index: var(--z-modal);
}
.layer-priority {
  z-index: var(--z-priority);
}

:root {
  --z-bg: -1;
  --z-far: 0;
  --z-mid: 10;
  --z-base: 20;
  --z-content: 30;
  --z-floating: 50;
  --z-overlay: 70;
  --z-modal: 90;
  --z-priority: 100;
}
```

### 2.2 Parallax Scroll System

Parallax effects create depth by moving background and foreground elements at different speeds during scroll, mimicking natural human perception.

#### Parallax Speed Definitions

| Layer            | Scroll Speed | Multiplier | Transform Direction | Use Case                       |
| ---------------- | ------------ | ---------- | ------------------- | ------------------------------ |
| Deep Background  | 0.1x         | 0.1        | Same as scroll      | Gradient meshes, stars         |
| Background       | 0.2x         | 0.2        | Same as scroll      | Floating blobs, distant shapes |
| Mid-Ground       | 0.5x         | 0.5        | Same as scroll      | Decorative rings, patterns     |
| Foreground       | 0.8x         | 0.8        | Same as scroll      | Floating icons, particles      |
| Content          | 1.0x         | 1.0        | Normal scroll       | Main text, CTAs                |
| Counter-Parallax | -0.3x        | -0.3       | Opposite            | Hover elements, sticky headers |

#### Parallax CSS Implementation

```css
.parallax-container {
  perspective: 1000px;
  overflow-x: hidden;
  overflow-y: auto;
}

.parallax-layer {
  position: absolute;
  transform-style: preserve-3d;
  will-change: transform;
}

/* Background layer - slowest */
.parallax-bg {
  transform: translateZ(-100px) scale(1.1);
  z-index: -10;
}

/* Mid layer - medium speed */
.parallax-mid {
  transform: translateZ(-50px) scale(1.05);
  z-index: 0;
}

/* Foreground layer - fastest */
.parallax-fg {
  transform: translateZ(0);
  z-index: 10;
}

/* Counter parallax - moves opposite */
.parallax-counter {
  transform: translateZ(50px) scale(0.95);
  z-index: 20;
}
```

#### Framer Motion Parallax Component

```tsx
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

interface ParallaxLayerProps {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}

export function ParallaxLayer({ children, speed = 0.5, className = '' }: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, -100 * speed]);

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}
```

### 2.3 3D Transform Specifications

The 3D transform system enables compelling spatial effects with defined perspective values and transform origins.

#### Perspective Values

| Context         | Perspective | CSS                   | Usage                           |
| --------------- | ----------- | --------------------- | ------------------------------- |
| Hero Section    | 800px       | `perspective: 800px`  | Main hero content               |
| Cards           | 1000px      | `perspective: 1000px` | Calculator cards, content cards |
| Buttons         | 600px       | `perspective: 600px`  | 3D button effects               |
| Particles       | 2000px      | `perspective: 2000px` | Background particles            |
| Transform Panel | 1200px      | `perspective: 1200px` | Form panels                     |

#### 3D Transform Presets

```css
/* Card tilt effect */
.card-3d {
  transform-style: preserve-3d;
  transform: perspective(1000px) rotateX(0deg) rotateY(0deg);
  transition: transform 0.1s ease-out;
}

.card-3d:hover {
  transform: perspective(1000px) rotateX(var(--tilt-y, 5deg)) rotateY(var(--tilt-x, -5deg));
}

/* Floating animation */
.float-3d {
  animation: float 6s ease-in-out infinite;
  transform-style: preserve-3d;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0) rotateX(0deg);
  }
  50% {
    transform: translateY(-20px) rotateX(2deg);
  }
}

/* 3D border effect */
.border-3d {
  position: relative;
}

.border-3d::before {
  content: '';
  position: absolute;
  inset: 0;
  transform: translateZ(-1px);
  background: linear-gradient(135deg, var(--color-coral), var(--color-deep-indigo));
  border-radius: inherit;
  z-index: -1;
}
```

#### GSAP 3D Transform Example

```tsx
import { gsap } from 'gsap';

export function create3DCardEffect(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  gsap.to(element, {
    rotationX: 0,
    rotationY: 0,
    duration: 0.5,
    ease: 'power2.out',
  });

  element.addEventListener('mousemove', (e) => {
    const rotateX = ((e.clientY - centerY) / rect.height) * 10;
    const rotateY = ((e.clientX - centerX) / rect.width) * 10;

    gsap.to(element, {
      rotationX: -rotateX,
      rotationY: rotateY,
      duration: 0.3,
      ease: 'power2.out',
    });
  });
}
```

---

## 3. Animation Specifications

### 3.1 Kinetic Typography

Kinetic typography uses variable font axes to create engaging text animations that respond to user attention and scroll position.

#### Font Axes Animation

```css
/* Weight interpolation */
@keyframes weight-shift {
  0% {
    font-variation-settings: 'wght' 300;
  }
  50% {
    font-variation-settings: 'wght' 500;
  }
  100% {
    font-variation-settings: 'wght' 300;
  }
}

.kinetic-weight {
  animation: weight-shift 4s ease-in-out infinite;
}

/* Width interpolation */
@keyframes width-shift {
  0% {
    font-variation-settings: 'wdth' 90;
  }
  50% {
    font-variation-settings: 'wdth' 100;
  }
  100% {
    font-variation-settings: 'wdth' 90;
  }
}

.kinetic-width {
  animation: width-shift 6s ease-in-out infinite;
}

/* Combined kinetic effect */
.kinetic-display {
  font-variation-settings:
    'wght' var(--weight, 400),
    'wdth' var(--wdth, 100);
  transition: font-variation-settings 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.kinetic-display:hover {
  --weight: 700;
  --wdth: 105;
}
```

#### Framer Motion Typography Component

```tsx
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

interface KineticTextProps {
  text: string;
  scrollProgress?: number;
}

export function KineticText({ text, scrollProgress = 0 }: KineticTextProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start center', 'end center'],
  });

  const weight = useTransform(scrollYProgress, [0, 0.5, 1], [300, 600, 700]);
  const width = useTransform(scrollYProgress, [0, 0.5, 1], [90, 100, 105]);

  return (
    <motion.h1
      ref={ref}
      style={{
        fontVariationSettings: `'wght' ${weight.get()}, 'wdth' ${width.get()}`,
      }}
      className="kinetic-display"
    >
      {text}
    </motion.h1>
  );
}
```

### 3.2 Micro-Interactions

Micro-interactions provide feedback and guidance through subtle animations on hover, focus, and active states.

#### Button Micro-Interactions

```css
/* Scale on hover */
.btn-interactive {
  transform: scale(1);
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-interactive:hover {
  transform: scale(1.05);
}

.btn-interactive:active {
  transform: scale(0.98);
}

/* Glow on focus */
.btn-glow:focus {
  outline: none;
  box-shadow:
    0 0 0 2px var(--color-nebula),
    0 0 0 4px var(--color-coral),
    0 0 20px rgba(255, 107, 107, 0.4);
}

/* Magnetic effect on hover */
.btn-magnetic {
  position: relative;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.btn-magnetic:hover {
  transform: translate(-50%, -50%) scale(1.1);
}
```

#### Input Field Micro-Interactions

```css
.input-interactive {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;
}

.input-interactive:hover {
  border-color: rgba(255, 107, 107, 0.5);
}

.input-interactive:focus {
  border-color: var(--color-coral);
  background: rgba(255, 107, 107, 0.05);
  box-shadow:
    0 0 0 3px rgba(255, 107, 107, 0.15),
    0 4px 20px rgba(0, 0, 0, 0.1);
  outline: none;
}

.input-interactive.valid {
  border-color: var(--color-success);
  background: rgba(16, 185, 129, 0.05);
}

.input-interactive.error {
  border-color: var(--color-error);
  background: rgba(239, 68, 68, 0.05);
}
```

#### Card Micro-Interactions

```css
.card-interactive {
  transition:
    transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    box-shadow 0.3s ease,
    border-color 0.3s ease;
}

.card-interactive:hover {
  transform: translateY(-4px);
  box-shadow:
    0 20px 40px rgba(0, 0, 0, 0.3),
    0 0 0 1px rgba(255, 107, 107, 0.1);
  border-color: rgba(255, 107, 107, 0.3);
}

/* Inner glow on hover */
.card-interactive::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: radial-gradient(
    800px circle at var(--mouse-x) var(--mouse-y),
    rgba(255, 107, 107, 0.1),
    transparent 40%
  );
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.card-interactive:hover::after {
  opacity: 1;
}
```

### 3.3 Scroll-Triggered Animations

Scroll animations create engaging reveal effects as content enters the viewport.

#### CSS Scroll Reveal

```css
/* Base reveal state */
.reveal {
  opacity: 0;
  transform: translateY(30px);
  transition:
    opacity 0.6s ease,
    transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Revealed state */
.reveal.active {
  opacity: 1;
  transform: translateY(0);
}

/* Staggered children */
.reveal-stagger > * {
  opacity: 0;
  transform: translateY(20px);
  transition:
    opacity 0.5s ease,
    transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.reveal-stagger > *:nth-child(1) {
  transition-delay: 0ms;
}
.reveal-stagger > *:nth-child(2) {
  transition-delay: 100ms;
}
.reveal-stagger > *:nth-child(3) {
  transition-delay: 200ms;
}
.reveal-stagger > *:nth-child(4) {
  transition-delay: 300ms;
}
.reveal-stagger > *:nth-child(5) {
  transition-delay: 400ms;
}
.reveal-stagger.active > * {
  opacity: 1;
  transform: translateY(0);
}
```

#### Framer Motion Scroll Reveal

```tsx
import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
}

export function Reveal({ children, delay = 0, duration = 0.6, direction = 'up' }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  const directions = {
    up: { y: 30, x: 0 },
    down: { y: -30, x: 0 },
    left: { y: 0, x: 30 },
    right: { y: 0, x: -30 },
  };

  return (
    <motion.div
      ref={ref}
      initial={{
        opacity: 0,
        x: directions[direction].x,
        y: directions[direction].y,
      }}
      animate={isInView ? { opacity: 1, x: 0, y: 0 } : {}}
      transition={{
        duration,
        delay,
        ease: [0.4, 0, 0.2, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

// Staggered grid component
export function StaggerGrid({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-100px' }}
      variants={{
        visible: { transition: { staggerChildren: 0.1 } },
      }}
    >
      {children}
    </motion.div>
  );
}
```

### 3.4 Cursor-Responsive Effects

Cursor effects create immersive interactions that respond to mouse position.

#### Gradient Follow Effect

```css
.cursor-gradient {
  position: relative;
  overflow: hidden;
}

.cursor-gradient::after {
  content: '';
  position: absolute;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(255, 107, 107, 0.3) 0%, transparent 70%);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.cursor-gradient:hover::after {
  opacity: 1;
}

.cursor-gradient .cursor-spot {
  position: absolute;
  width: 40px;
  height: 40px;
  background: radial-gradient(circle, rgba(255, 107, 107, 0.4) 0%, transparent 70%);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  mix-blend-mode: screen;
}
```

#### React Cursor Follower Component

```tsx
import { useEffect, useState } from 'react';
import { motion, useSpring, useTransform, useMotionValue } from 'framer-motion';

export function CursorFollower() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 700 };
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <motion.div style={{ x, y }} className="fixed pointer-events-none z-50 mix-blend-screen">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-coral/40 to-coral-soft/40 blur-md" />
    </motion.div>
  );
}
```

---

## 4. Component Architecture

### 4.1 Bento-Grid Layout

The Bento grid system creates modular, responsive card layouts inspired by Apple's design language, using a 12-column grid system.

#### Grid System

| Breakpoint            | Columns | Gutter | Container Max |
| --------------------- | ------- | ------ | ------------- |
| Mobile (< 640px)      | 4       | 16px   | 100%          |
| Tablet (640-1024px)   | 8       | 20px   | 640px → 100%  |
| Desktop (1024-1280px) | 12      | 24px   | 1024px        |
| Large (> 1280px)      | 12      | 24px   | 1280px        |

#### Grid Span Utilities

```css
.bento-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
}

@media (min-width: 640px) {
  .bento-grid {
    grid-template-columns: repeat(8, 1fr);
    gap: var(--space-5);
  }
}

@media (min-width: 1024px) {
  .bento-grid {
    grid-template-columns: repeat(12, 1fr);
    gap: var(--space-6);
  }
}

/* Span utilities */
.col-span-1 {
  grid-column: span 1 / span 1;
}
.col-span-2 {
  grid-column: span 2 / span 2;
}
.col-span-3 {
  grid-column: span 3 / span 3;
}
.col-span-4 {
  grid-column: span 4 / span 4;
}
.col-span-6 {
  grid-column: span 6 / span 6;
}
.col-span-8 {
  grid-column: span 8 / span 8;
}
.col-span-12 {
  grid-column: span 12 / span 12;
}

/* Row span */
.row-span-1 {
  grid-row: span 1 / span 1;
}
.row-span-2 {
  grid-row: span 2 / span 2;
}
.row-span-3 {
  grid-row: span 3 / span 3;
}

/* Responsive spans */
@media (max-width: 639px) {
  .col-span-mobile-4 {
    grid-column: span 4 / span 4;
  }
  .col-span-mobile-2 {
    grid-column: span 2 / span 2;
  }
}
```

#### Bento Grid Component

```tsx
import { motion } from 'framer-motion';

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  span?: '1x1' | '2x1' | '1x2' | '2x2' | '3x1' | '1x3';
  hoverEffect?: boolean;
}

export function BentoCard({
  children,
  className = '',
  span = '1x1',
  hoverEffect = true,
}: BentoCardProps) {
  const spanClasses = {
    '1x1': 'col-span-1 row-span-1',
    '2x1': 'col-span-2 row-span-1',
    '1x2': 'col-span-1 row-span-2',
    '2x2': 'col-span-2 row-span-2',
    '3x1': 'col-span-3 row-span-1',
    '1x3': 'col-span-1 row-span-3',
  };

  return (
    <motion.div
      className={`
        relative overflow-hidden rounded-2xl
        bg-gradient-to-br from-white/5 to-white/0
        border border-white/10
        glass
        ${spanClasses[span]}
        ${className}
      `}
      whileHover={hoverEffect ? { scale: 1.02 } : {}}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}
```

### 4.2 Hover-Activated Content Reveal

Hover interactions reveal additional content through expansion, overlays, and tooltips.

#### Expansion Patterns

```css
/* Card expansion */
.card-expand {
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.card-expand-content {
  max-height: 0;
  opacity: 0;
  transition:
    max-height 0.4s ease,
    opacity 0.3s ease 0.1s;
}

.card-expand:hover .card-expand-content {
  max-height: 500px;
  opacity: 1;
}

/* Overlay reveal */
.card-overlay {
  position: relative;
  overflow: hidden;
}

.card-overlay-content {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, var(--color-void) 0%, var(--color-nebula) 100%);
  opacity: 0;
  transform: translateY(100%);
  transition:
    opacity 0.3s ease,
    transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.card-overlay:hover .card-overlay-content {
  opacity: 1;
  transform: translateY(0);
}

/* Tooltip reveal */
.tooltip-container {
  position: relative;
}

.tooltip-content {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%) translateY(10px);
  opacity: 0;
  pointer-events: none;
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.tooltip-container:hover .tooltip-content {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
  pointer-events: auto;
}
```

### 4.3 Dark/Light Mode System

The theming system uses CSS custom properties for smooth theme transitions.

#### Theme Variables

```css
:root {
  /* Light theme (default) */
  --bg-primary: #ffffff;
  --bg-secondary: #f8fafc;
  --bg-tertiary: #f1f5f9;
  --text-primary: #0a0e27;
  --text-secondary: #475569;
  --text-muted: #94a3b8;
  --border-color: #e2e8f0;
  --accent: #ff6b6b;

  /* Dark theme */
  [data-theme='dark'] {
    --bg-primary: #0a0e27;
    --bg-secondary: #1a1f4d;
    --bg-tertiary: #2d3561;
    --text-primary: #ffffff;
    --text-secondary: #cbd5e1;
    --text-muted: #64748b;
    --border-color: rgba(255, 255, 255, 0.1);
    --accent: #ff6b6b;
  }
}

/* Smooth theme transition */
*,
*::before,
*::after {
  transition:
    background-color 0.3s ease,
    border-color 0.3s ease,
    color 0.3s ease;
}
```

#### Theme Toggle Component

```tsx
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <button
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
      aria-label="Toggle theme"
    >
      {theme === 'light' ? (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
          />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z"
          />
        </svg>
      )}
    </button>
  );
}
```

### 4.4 AI Personalization

AI personalization adapts the interface based on user behavior and preferences.

#### User Preference Detection

```tsx
interface UserPreferences {
  preferredCalculator?: string;
  theme: 'light' | 'dark' | 'system';
  compactView: boolean;
  frequentActions: string[];
  lastVisit: Date;
}

function detectUserPreferences(): UserPreferences {
  // Analyze user behavior
  const visitedPages = JSON.parse(localStorage.getItem('visitedPages') || '[]');
  const frequentCategory = analyzeFrequentCategory(visitedPages);

  return {
    preferredCalculator: frequentCategory,
    theme: detectThemePreference(),
    compactView: detectCompactPreference(),
    frequentActions: getFrequentActions(),
    lastVisit: new Date(),
  };
}

// Contextual content adaptation
function adaptContentForUser(prefs: UserPreferences) {
  return {
    featuredCalculators: getFeaturedCalculators(prefs.preferredCalculator),
    personalizedGreeting: generateGreeting(prefs),
    quickActions: getQuickActions(prefs.frequentActions),
  };
}
```

---

## 5. Technical Implementation

### 5.1 CSS Custom Properties Reference

Complete reference of all CSS custom properties used in the 2026 design system.

#### Color Properties

```css
:root {
  /* Deep Space Colors */
  --color-void: #0a0e27;
  --color-nebula: #1a1f4d;
  --color-deep-indigo: #2d3561;
  --color-cosmic: #1e2548;

  /* Coral Accents */
  --color-coral: #ff6b6b;
  --color-coral-soft: #ff8e8e;
  --color-coral-glow: #ff9a9e;

  /* Semantic Colors */
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;
  --color-info: #3b82f6;

  /* Functional Gradients */
  --gradient-cosmic: linear-gradient(
    135deg,
    var(--color-void),
    var(--color-nebula),
    var(--color-deep-indigo)
  );
  --gradient-coral-fire: linear-gradient(135deg, var(--color-coral), var(--color-coral-glow));
  --gradient-hero: linear-gradient(
    135deg,
    var(--color-void),
    var(--color-nebula),
    rgba(255, 107, 107, 0.15)
  );
}
```

#### Spacing Properties

```css
:root {
  /* Base Spacing */
  --space-0: 0px;
  --space-px: 1px;
  --space-0-5: 2px;
  --space-1: 4px;
  --space-1-5: 6px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;
  --space-32: 128px;

  /* Semantic Spacing */
  --space-section: var(--space-16);
  --space-card: var(--space-6);
  --space-container: var(--space-8);
}
```

#### Animation Properties

```css
:root {
  /* Durations */
  --duration-fast: 150ms;
  --duration-normal: 200ms;
  --duration-slow: 300ms;
  --duration-slower: 500ms;

  /* Easings */
  --ease-linear: linear;
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);

  /* Z-Index Scale */
  --z-bg: -1;
  --z-far: 0;
  --z-mid: 10;
  --z-base: 20;
  --z-content: 30;
  --z-floating: 50;
  --z-overlay: 70;
  --z-modal: 90;
  --z-priority: 100;
}
```

### 5.2 Animation Library Guidelines

Guidelines for choosing between GSAP and Framer Motion based on use case.

| Use Case                 | Recommended Library | Rationale                                   |
| ------------------------ | ------------------- | ------------------------------------------- |
| Complex timelines        | GSAP                | Better timeline management, precise control |
| Scroll-triggered         | Framer Motion       | Native scroll hooks, simpler API            |
| Physics-based animations | Framer Motion       | Built-in spring physics                     |
| SVG animations           | GSAP                | Superior SVG manipulation                   |
| Layout transitions       | Framer Motion       | `layout` prop handles complex transitions   |
| Performance-critical     | GSAP                | Lower overhead for simple animations        |
| 3D transforms            | Framer Motion       | Better transform state management           |
| Hover micro-interactions | CSS / Framer Motion | Keep it simple                              |

#### Library Setup

```bash
# Install dependencies
npm install framer-motion gsap
```

#### Framer Motion Example

```tsx
import { motion, AnimatePresence } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] },
  },
};

export function AnimatedList({ items }: { items: string[] }) {
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible">
      {items.map((item) => (
        <motion.div key={item} variants={itemVariants}>
          {item}
        </motion.div>
      ))}
    </motion.div>
  );
}
```

#### GSAP Example

```tsx
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initHeroAnimation() {
  const tl = gsap.timeline();

  tl.from('.hero-title', {
    y: 100,
    opacity: 0,
    duration: 1,
    ease: 'power3.out',
  })
    .from(
      '.hero-subtitle',
      {
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
      },
      '-=0.6',
    )
    .from(
      '.hero-cta',
      {
        scale: 0.8,
        opacity: 0,
        duration: 0.6,
        ease: 'back.out(1.7)',
      },
      '-=0.4',
    );

  // Parallax elements
  gsap.to('.hero-bg', {
    yPercent: 30,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero-section',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });
}
```

### 5.3 Performance Optimization

Guidelines for maintaining 60fps animations and smooth user experience.

#### Performance Best Practices

```css
/* Use transform for animations */
.animating {
  will-change: transform, opacity;
  transform: translateZ(0);
  backface-visibility: hidden;
}

/* Avoid animating expensive properties */
.do-not-animate {
  /* Bad: triggers layout recalculation */
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;

  /* Good: uses compositor only */
  transform: scale(1.1);
  opacity: 0.9;
}

/* GPU acceleration hints */
.gpu-accelerated {
  transform: translate3d(0, 0, 0);
  will-change: transform;
}
```

#### Reduced Motion Support

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* Fallback for browsers that don't support reduced motion */
@media (prefers-reduced-motion: no-preference) {
  .animate {
    animation-duration: 0.3s;
  }
}
```

#### Performance Monitoring Component

```tsx
import { useEffect, useState } from 'react';

export function PerformanceMonitor() {
  const [fps, setFps] = useState(60);

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();

    const measureFps = () => {
      const now = performance.now();
      frameCount++;

      if (now - lastTime >= 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)));
        frameCount = 0;
        lastTime = now;
      }

      requestAnimationFrame(measureFps);
    };

    const rafId = requestAnimationFrame(measureFps);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return <div className="fixed bottom-4 left-4 z-50 text-xs text-muted">FPS: {fps}</div>;
}
```

---

## 6. Implementation Roadmap

### 6.1 Phase 1: Design Tokens & Base Styles

**Duration**: 1 week

| Task                   | Description                                 | Deliverable          |
| ---------------------- | ------------------------------------------- | -------------------- |
| Define color tokens    | Create CSS custom properties for all colors | `design-tokens.css`  |
| Define typography      | Set up variable fonts and type scale        | `typography.css`     |
| Define spacing         | Implement 8pt grid tokens                   | `spacing.css`        |
| Create reset styles    | Browser normalization and base styles       | `reset.css`          |
| Set up Tailwind config | Configure Tailwind with design tokens       | `tailwind.config.ts` |
| Create glass effects   | Define Glassmorphism 2.0 classes            | `glass.css`          |

**Dependencies**: None

**Testing Checklist**:

- [ ] All CSS variables are defined and accessible
- [ ] Typography renders correctly across browsers
- [ ] Spacing is consistent with 8pt grid
- [ ] Glass effects work on supported browsers

### 6.2 Phase 2: Core Components

**Duration**: 2 weeks

| Task                | Description                          | Deliverable     |
| ------------------- | ------------------------------------ | --------------- |
| Header component    | Sticky header with navigation        | `Header.tsx`    |
| Footer component    | 4-column responsive footer           | `Footer.tsx`    |
| Hero section        | Animated hero with parallax          | `Hero.tsx`      |
| Container component | Responsive container with max-widths | `Container.tsx` |
| Grid system         | Bento grid layout utilities          | `Grid.tsx`      |

**Dependencies**: Phase 1 complete

**Testing Checklist**:

- [ ] Header is sticky and responsive
- [ ] Mobile menu works correctly
- [ ] Hero animations are smooth
- [ ] Footer columns stack on mobile

### 6.3 Phase 3: Calculator Cards & Bento Grid

**Duration**: 2 weeks

| Task            | Description                      | Deliverable          |
| --------------- | -------------------------------- | -------------------- |
| Calculator card | Reusable card with hover effects | `CalculatorCard.tsx` |
| Bento grid      | Grid system with span utilities  | `BentoGrid.tsx`      |
| Category cards  | Cards for calculator categories  | `CategoryCard.tsx`   |
| Stats cards     | Animated statistics display      | `StatCard.tsx`       |
| Hover reveal    | Content reveal interactions      | `HoverReveal.tsx`    |

**Dependencies**: Phase 2 complete

**Testing Checklist**:

- [ ] Cards expand correctly on hover
- [ ] Grid is responsive across breakpoints
- [ ] Animations don't cause layout shifts
- [ ] All card variants work correctly

### 6.4 Phase 4: Animations & Micro-Interactions

**Duration**: 2 weeks

| Task               | Description                      | Deliverable          |
| ------------------ | -------------------------------- | -------------------- |
| Scroll animations  | Reveal animations for sections   | `ScrollReveal.tsx`   |
| Parallax system    | Parallax scroll effects          | `ParallaxLayer.tsx`  |
| Micro-interactions | Button, input, card interactions | CSS + components     |
| Kinetic typography | Variable font animations         | `KineticText.tsx`    |
| Cursor effects     | Custom cursor and follows        | `Cursor.tsx`         |
| Page transitions   | Route transition animations      | `PageTransition.tsx` |

**Dependencies**: Phase 3 complete

**Testing Checklist**:

- [ ] All animations are 60fps
- [ ] Reduced motion preference is respected
- [ ] Scroll animations trigger correctly
- [ ] Micro-interactions provide feedback

### 6.5 Phase 5: AI Personalization & Optimization

**Duration**: 1 week

| Task                | Description                         | Deliverable               |
| ------------------- | ----------------------------------- | ------------------------- |
| Theme detection     | Automatic dark/light mode           | `ThemeDetector.tsx`       |
| User preferences    | Store and apply preferences         | `UserPreferences.tsx`     |
| Content adaptation  | Dynamic content based on usage      | `PersonalizedContent.tsx` |
| Performance audit   | Identify and fix performance issues | Performance report        |
| Accessibility audit | WCAG 2.1 AA compliance              | Accessibility report      |

**Dependencies**: Phase 4 complete

**Testing Checklist**:

- [ ] Theme switches smoothly
- [ ] User preferences are persisted
- [ ] Performance metrics meet targets (Lighthouse 90+)
- [ ] Accessibility tests pass

---

## Appendix

### A. File Structure

```
client/src/
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── Container.tsx
│   ├── Hero/
│   │   ├── Hero.tsx
│   │   ├── HeroBackground.tsx
│   │   └── ParallaxLayer.tsx
│   ├── UI/
│   │   ├── BentoGrid.tsx
│   │   ├── BentoCard.tsx
│   │   ├── CalculatorCard.tsx
│   │   └── StatCard.tsx
│   ├── Animation/
│   │   ├── ScrollReveal.tsx
│   │   ├── KineticText.tsx
│   │   ├── ParallaxLayer.tsx
│   │   └── Cursor.tsx
│   └── Personalization/
│       ├── ThemeToggle.tsx
│       ├── UserPreferences.tsx
│       └── PersonalizedContent.tsx
├── styles/
│   ├── tokens/
│   │   ├── colors.css
│   │   ├── typography.css
│   │   └── spacing.css
│   ├── components/
│   │   ├── glass.css
│   │   ├── animations.css
│   │   └── micro-interactions.css
│   └── index.css
└── hooks/
    ├── useScrollReveal.ts
    ├── useParallax.ts
    ├── useCursorPosition.ts
    └── useUserPreferences.ts
```

### B. Browser Support

| Browser        | Version | Support |
| -------------- | ------- | ------- |
| Chrome         | 90+     | Full    |
| Firefox        | 88+     | Full    |
| Safari         | 15+     | Full    |
| Edge           | 90+     | Full    |
| iOS Safari     | 15+     | Full    |
| Chrome Android | 90+     | Full    |

### C. Performance Targets

| Metric        | Target            |
| ------------- | ----------------- |
| LCP           | < 2.5s            |
| FID           | < 100ms           |
| CLS           | < 0.1             |
| Animation FPS | 60fps             |
| Bundle Size   | < 200KB (gzipped) |

---

## Document Change Log

| Version | Date       | Author      | Changes               |
| ------- | ---------- | ----------- | --------------------- |
| 1.0     | 2026-01-28 | Design Team | Initial specification |

---

_FinancialCalcPro 2026 Homepage Redesign - Design Specification_
