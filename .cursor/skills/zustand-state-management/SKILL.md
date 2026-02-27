---
name: zustand-state-management
description: Guides using Zustand as the default state management solution in this project, especially in front-booking-platform React components, with patterns for creating stores, using selectors, and refactoring from other approaches.
---

# Zustand State Management

## When to Use This Skill

Use this skill when:

- Working on client-side state in `front-booking-platform` React components (for example `components/ui/image-upload-field.tsx` or dashboard pages).
- Designing state for multi-step flows (such as salon creation wizards) that need to share data across steps.
- Refactoring existing state that relies on heavy prop-drilling, React context, or ad-hoc singletons.

Zustand is the **preferred and default** state management library for this project.

## Core Guidelines

1. **Default to Zustand for shared state**
   - Any state shared across components, steps, or pages should live in a Zustand store.
   - Avoid adding new Redux, MobX, Recoil, or global React context solutions.

2. **Keep simple, local UI state in components**
   - Transient values that are truly local and not reused (e.g. a simple open/closed toggle) can remain in `useState`.
   - When local state starts being passed down more than 2–3 levels or mirrored in multiple places, move it to a store.

3. **Model stores around domains**
   - Prefer one store per domain or flow (e.g. `useSalonWizardStore`, `useImageUploadStore`, `useBookingStore`) instead of one huge global store.

4. **Use selectors for render optimization**
   - Always use selectors: `useStore((state) => state.slice)` to limit re-renders.

## Store Template

Use this pattern when creating a new store:

```ts
import { create } from "zustand";

type State = {
  isUploading: boolean;
  files: File[];
  previewUrl: string | null;
  error?: string;
};

type Actions = {
  setFiles: (files: FileList | null) => void;
  startUpload: () => Promise<void>;
  clearError: () => void;
};

export const useImageUploadStore = create<State & Actions>((set, get) => ({
  isUploading: false,
  files: [],
  previewUrl: null,
  error: undefined,

  setFiles(files) {
    const list = files ? Array.from(files) : [];
    set({ files: list });
  },

  async startUpload() {
    const { files } = get();
    if (!files.length) return;

    set({ isUploading: true, error: undefined });
    try {
      // TODO: call upload API here
    } catch (error) {
      set({ error: "آپلود تصویر با خطا مواجه شد" });
    } finally {
      set({ isUploading: false });
    }
  },

  clearError() {
    set({ error: undefined });
  },
}));
```

## Component Usage Pattern

When consuming a store in components:

```tsx
import { useImageUploadStore } from "@/stores/image-upload-store";

const isUploading = useImageUploadStore((state) => state.isUploading);
const previewUrl = useImageUploadStore((state) => state.previewUrl);
const setFiles = useImageUploadStore((state) => state.setFiles);
const startUpload = useImageUploadStore((state) => state.startUpload);
```

- Subscribe to only what the component needs.
- For derived data, either compute it in the store or use selectors that compute values from state.

## Refactoring Existing Components

When you find components that:

- Manage complex state locally **and** need to share it with a wizard or summary step (e.g. image uploads, selected services, schedule configuration), or
- Pass state and callbacks through many layers of props,

then:

1. Extract the shared parts into a new Zustand store using the template above.
2. Replace prop-drilling with direct store access via selectors.
3. Keep purely presentational concerns (layout, styling) in the component.

For example, `ImageUploadField` can:

- Use its local state for preview-only concerns when isolated.
- Or collaborate with a `useImageUploadStore` to persist selected files and URLs across steps in the salon wizard.

## Additional Notes

- Follow the official Zustand docs for advanced features (middleware, devtools, persistence) when needed.
- Prefer small, focused actions that update minimal slices of state.
- Keep asynchronous logic (API calls, side effects) inside store actions when it clarifies the data flow.

