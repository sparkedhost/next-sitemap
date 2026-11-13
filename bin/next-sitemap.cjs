#!/usr/bin/env node
const envLoader = require('@next/env')

// Load environment variables before loading the CLI.
envLoader.loadEnvConfig(process.cwd(), process.env.NODE_ENV === 'development')

// Use native import so configuration files can be ESM or CommonJS.
import('../dist/esm/cli.js').then(({ CLI }) => new CLI().execute())
