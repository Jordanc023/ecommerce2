# AGENTS.md - Development Guidelines for G.Take Dashboard

This file contains guidelines and commands for agentic coding agents working on this e-commerce management dashboard.

## Project Overview

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript (strict mode enabled)
- **Styling**: Tailwind CSS v4 with custom design system
- **UI Components**: Custom component library with shadcn/ui patterns
- **Font**: Outfit (Google Font)
- **Theme**: Dark/glassmorphic design with warm sunset accents (orange, yellow, lime)

## Development Commands

### Core Commands
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run ESLint
npm run lint
```

### Testing
This project currently has no test framework configured. If adding tests:
- Prefer Jest + React Testing Library for component tests
- Use Vitest for unit tests in lib/ directory
- Test files should follow `*.test.ts` or `*.test.tsx` pattern

## Code Style Guidelines

### TypeScript & Imports
- Use strict TypeScript configuration
- Import React explicitly in components: `import React from 'react'`
- Use type imports for types: `import type { Metadata } from "next"`
- Prefer named exports: `export function ComponentName()`
- Use interface for component props and object shapes

### Component Structure
```typescript
'use client'; // Add for client components with interactivity

import React from 'react';

// Interface for props
interface ComponentProps {
    prop1: string;
    prop2?: number; // Optional props
}

export function ComponentName({ prop1, prop2 }: ComponentProps) {
    return (
        <div className="...">
            {/* Component content */}
        </div>
    );
}
```

### Styling Conventions

#### Tailwind CSS Patterns
- Use 4-space indentation for JSX
- Prefer semantic class ordering: `layout typography colors effects`
- Custom color palette:
  - Primary: `orange-500/400`, `yellow-500/400`, `lime-500/400`
  - Background: `slate-800/700`, `white/10/5`
  - Text: `white`, `slate-300/400/500`
  - Accent: `#FB923C`, `#FACC15`, `#A3E635`, `#FED7AA`

#### Glassmorphic Design System
```css
/* Standard card background */
bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-2xl border border-white/20

/* Interactive elements */
hover:bg-white/10 hover:border-[#FED7AA]/30 transition-all

/* Elevated elements */
shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]
```

#### Border Radius
- Cards: `rounded-[40px]` (large)
- Buttons/Inputs: `rounded-xl` or `rounded-3xl`
- Small elements: `rounded-full`

### File Organization

#### Directory Structure
```
app/
├── app/                 # Next.js app router pages
├── components/          # React components
│   ├── ui/             # Reusable UI components
│   └── [feature]/      # Feature-specific components
├── lib/                # Utilities and business logic
├── public/             # Static assets
└── styles/             # Global styles
```

#### Naming Conventions
- Components: PascalCase (`HomeView.tsx`, `AnalyticsDashboard.tsx`)
- Files: kebab-case for utilities (`ai_service.ts`, `bundle_logic.ts`)
- CSS Classes: Tailwind only (no custom CSS unless necessary)
- Functions: camelCase (`getAIAdvice`, `calculateMetrics`)

### UI Component Patterns

#### Button Component
```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "ghost" | "danger" | "ocean";
}

// Use consistent base classes and variant system
```

#### Card Pattern
```typescript
<div className="bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-2xl 
                border border-white/20 rounded-[40px] p-8 
                shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
    {/* Card content */}
</div>
```

### State Management
- Use React hooks for local state
- For complex state, consider Context API or Zustand
- API calls should be in lib/ directory with proper error handling

### Error Handling
```typescript
try {
    // API call or operation
} catch (error: any) {
    console.error("Operation failed:", error);
    return `❌ Error: ${error.message}`;
}
```

### Internationalization
- Primary language: Spanish (es)
- Use lang="es" in HTML root
- UI text should be in Spanish unless otherwise specified

### Performance Guidelines
- Use 'use client' directive only when necessary
- Implement proper loading states for async operations
- Optimize images and assets
- Use React.memo for expensive components when needed

### Git Workflow
- Commit messages should be concise and descriptive
- Use conventional commits when possible: `feat:`, `fix:`, `refactor:`
- Always run `npm run lint` before committing

### Security Notes
- API keys should use environment variables in production
- Never commit sensitive data
- Validate all user inputs
- Use proper CORS headers for API endpoints

## Development Workflow

1. **Setup**: Run `npm install` to install dependencies
2. **Development**: Start with `npm run dev`
3. **Linting**: Run `npm run lint` before committing
4. **Building**: Test build with `npm run build`
5. **Testing**: Add tests when implementing new features

## Common Patterns

### API Service Pattern
```typescript
export interface ApiResponse {
    // Define response structure
}

export async function apiCall(params: any): Promise<ApiResponse> {
    try {
        const response = await fetch(url, options);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}
```

### Utility Function Pattern
```typescript
// lib/utils.ts
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
```

### Component Props Pattern
```typescript
interface ComponentProps {
    children?: React.ReactNode;
    className?: string;
    // Other specific props
}
```

## Tools & Extensions

- **ESLint**: Configured with Next.js rules
- **TypeScript**: Strict mode enabled
- **Tailwind CSS**: v4 with PostCSS
- **Path Aliases**: `@/*` maps to project root

## Notes for Agents

- This is a Spanish-language application (dashboard de e-commerce)
- The design system uses glassmorphic effects with warm sunset color scheme (orange, yellow, lime)
- Components should follow the established visual patterns
- Always maintain the dark theme aesthetic
- Use semantic HTML and accessibility best practices
- Test responsive design (mobile-first approach)