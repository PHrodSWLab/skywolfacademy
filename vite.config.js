import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        encyclopedia: resolve(__dirname, 'encyclopedia.html'),
        repertoire: resolve(__dirname, 'repertoire.html'),
        intonation: resolve(__dirname, 'intonation.html'),
        dulcimer: resolve(__dirname, 'dulcimer.html'),
        sheng: resolve(__dirname, 'sheng.html'),
        kalimba: resolve(__dirname, 'kalimba.html'),
        etherealDrum: resolve(__dirname, 'ethereal-drum.html'),
        paigu: resolve(__dirname, 'paigu.html'),
        tinWhistle: resolve(__dirname, 'tin-whistle.html'),
        chordStrike: resolve(__dirname, 'chord-strike.html'),
        stem: resolve(__dirname, 'stem.html'),
        party: resolve(__dirname, 'party.html'),
        economy: resolve(__dirname, 'economy.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three-vendor';
          if (id.includes('node_modules/smplr')) return 'audio-vendor';
          if (id.includes('node_modules/gsap') || id.includes('node_modules/animejs')) return 'motion-vendor';
          return undefined;
        },
      },
    },
  },
});
