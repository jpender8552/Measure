import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the built app can be hosted from any folder or domain.
export default defineConfig({ base: './', plugins: [react()] });
