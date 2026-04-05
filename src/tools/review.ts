/**
 * Code review tool: review_mod_code
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

interface ReviewIssue {
  severity: '🔴 Critical' | '🟠 Warning' | '🟡 Suggestion';
  message: string;
  line?: string;
}

const REVIEW_RULES: Array<{
  pattern: RegExp;
  severity: ReviewIssue['severity'];
  message: string;
}> = [
  // Critical issues
  { pattern: /import\s+net\.minecraft\.client/m, severity: '🔴 Critical', message: 'Possible client class import in server code. Ensure this file is client-side only, or guard with Dist.CLIENT.' },
  { pattern: /Registry\.register\s*\(/m, severity: '🔴 Critical', message: 'Direct Registry.register() call. Use DeferredRegister instead.' },
  { pattern: /ForgeRegistries\.\w+\.register\s*\(/m, severity: '🔴 Critical', message: 'Direct ForgeRegistries register call. Use DeferredRegister instead.' },
  { pattern: /new\s+Item\(\)/m, severity: '🔴 Critical', message: 'Direct Item instantiation without properties. Use new Item(new Item.Properties()).' },
  { pattern: /@SubscribeEvent[\s\S]*?(?:public|private|protected)\s+(?!static)/m, severity: '🔴 Critical', message: '@SubscribeEvent methods in @EventBusSubscriber class MUST be static.' },
  { pattern: /MinecraftForge\.EVENT_BUS\.register\(this\)/m, severity: '🔴 Critical', message: 'Registering "this" on EVENT_BUS will leak instances. Use @EventBusSubscriber annotation or register a static class.' },

  // Warnings
  { pattern: /extends\s+Screen\b/m, severity: '🟠 Warning', message: 'Screen class is client-side only. Ensure it is in a client-only package.' },
  { pattern: /System\.out\.println/m, severity: '🟠 Warning', message: 'Use a mod-specific Logger (LogUtils.getLogger()) instead of System.out.println.' },
  { pattern: /Thread\.sleep/m, severity: '🟠 Warning', message: 'Thread.sleep() blocks the game thread. Use scheduled tasks or tick counters instead.' },
  { pattern: /SimpleChannel|SimpleNetwork/m, severity: '🟠 Warning', message: 'For NeoForge, use CustomPacketPayload instead of SimpleChannel (Forge legacy API).' },
  { pattern: /LazyOptional/m, severity: '🟠 Warning', message: 'For NeoForge 21.1+, the capability system has changed. LazyOptional is a Forge pattern.' },
  { pattern: /getCapability\s*\(/m, severity: '🟠 Warning', message: 'Capability API differs between Forge and NeoForge. Verify correct pattern for target loader.' },

  // Suggestions
  { pattern: /new\s+ResourceLocation\s*\(\s*"[^"]+"\s*,/m, severity: '🟡 Suggestion', message: 'Consider using ResourceLocation.fromNamespaceAndPath() or ResourceLocation.parse() for clearer intent.' },
  { pattern: /\.get\(\)\s*\.\s*get\(\)/m, severity: '🟡 Suggestion', message: 'Chained .get().get() calls may NPE. Consider using Optional/null checks.' },
  { pattern: /CompoundTag/m, severity: '🟡 Suggestion', message: 'Consider using Codecs for serialization instead of manual CompoundTag read/write when possible.' },
  { pattern: /(?:public|private)\s+\w+\s+\w+\s*=\s*null\s*;/m, severity: '🟡 Suggestion', message: 'Nullable fields should use @Nullable annotation for documentation.' },
];

export function registerReviewTools(server: McpServer): void {
  server.tool(
    'review_mod_code',
    'Review Java code for common Forge/NeoForge modding mistakes. Detects 15+ patterns including registration errors, event bus issues, client/server mixing, and more.',
    {
      code: z.string().describe('Java source code to review'),
      loader: z.enum(['forge', 'neoforge']).optional().describe('Target mod loader for loader-specific checks'),
    },
    async ({ code, loader }) => {
      const issues: ReviewIssue[] = [];

      for (const rule of REVIEW_RULES) {
        const match = code.match(rule.pattern);
        if (match) {
          // Extract the matching line for context
          const lineIdx = code.substring(0, match.index).split('\n').length;
          issues.push({
            severity: rule.severity,
            message: rule.message,
            line: `Line ~${lineIdx}`,
          });
        }
      }

      // Loader-specific checks
      if (loader === 'neoforge') {
        if (code.includes('Mod.EventBusSubscriber')) {
          issues.push({
            severity: '🟠 Warning',
            message: 'NeoForge uses @EventBusSubscriber (not @Mod.EventBusSubscriber). Check import.',
          });
        }
        if (code.includes('MinecraftForge.EVENT_BUS')) {
          issues.push({
            severity: '🔴 Critical',
            message: 'NeoForge uses NeoForge.EVENT_BUS, not MinecraftForge.EVENT_BUS.',
          });
        }
      }

      if (loader === 'forge') {
        if (code.includes('NeoForge.EVENT_BUS')) {
          issues.push({
            severity: '🔴 Critical',
            message: 'Forge uses MinecraftForge.EVENT_BUS, not NeoForge.EVENT_BUS.',
          });
        }
        if (code.includes('CustomPacketPayload')) {
          issues.push({
            severity: '🟠 Warning',
            message: 'CustomPacketPayload is a NeoForge API. Forge uses SimpleChannel for networking.',
          });
        }
      }

      if (issues.length === 0) {
        return { content: [{ type: 'text', text: '✅ No common issues detected. Code looks good!' }] };
      }

      const critical = issues.filter(i => i.severity.startsWith('🔴'));
      const warnings = issues.filter(i => i.severity.startsWith('🟠'));
      const suggestions = issues.filter(i => i.severity.startsWith('🟡'));

      const lines: string[] = [`# Code Review Results\n`];
      lines.push(`Found **${issues.length}** issue(s): ${critical.length} critical, ${warnings.length} warnings, ${suggestions.length} suggestions\n`);

      for (const issue of issues) {
        lines.push(`${issue.severity}: ${issue.message}${issue.line ? ` (${issue.line})` : ''}`);
      }

      return { content: [{ type: 'text', text: lines.join('\n') }] };
    },
  );
}
