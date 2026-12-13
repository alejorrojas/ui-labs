#!/usr/bin/env node
// Runs the TypeScript CLI through tsx (hackathon: tsx is needed at runtime).
import { register } from "tsx/esm/api";

register();
await import("../src/cli.ts");
