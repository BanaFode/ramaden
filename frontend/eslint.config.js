import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

// Configuration ESLint pour le projet frontend
export default defineConfig([
  // Ignore le dossier 'dist' globalement pour le linting
  globalIgnores(['dist']),
  {
    // Applique cette configuration aux fichiers JavaScript et JSX
    files: ['**/*.{js,jsx}'],
    // Étend les configurations recommandées d'ESLint, React Hooks et React Refresh (pour Vite)
    extends: [
      js.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    // Options de langage pour l'analyse du code
    languageOptions: {
      ecmaVersion: 2020, // Spécifie la version ECMAScript à utiliser
      globals: globals.browser, // Définit les variables globales disponibles dans un environnement de navigateur
      parserOptions: {
        ecmaVersion: 'latest', // Utilise la dernière version d'ECMAScript pour le parseur
        ecmaFeatures: { jsx: true }, // Active le support de JSX
        sourceType: 'module', // Indique que le code est un module ES
      },
    },
    // Règles ESLint personnalisées
    rules: {
      // Configure la règle 'no-unused-vars' pour ignorer les variables commençant par une majuscule ou un underscore
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
  // New configuration for test files
  {
    files: ['**/*.test.{js,jsx}'], // Target test files
    languageOptions: {
      globals: {
        ...globals.browser, // Include browser globals
        ...globals.jest,    // Add Jest globals
      },
    },
  },
  {
    files: ['vite.config.js', 'postcss.config.js'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
])