import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function readProvidersSettingsSource(): string {
  return readFileSync(join(process.cwd(), 'src/components/settings/ProvidersSettings.tsx'), 'utf-8');
}

describe('providers settings commercial SSO removal', () => {
  it('hides Jurismind from selectable provider types and list', () => {
    const source = readProvidersSettingsSource();

    // Cannot add Jurismind via the picker
    expect(source).toContain("t.id !== 'jurismind'");
    // Existing Jurismind configs are filtered out of the settings list
    expect(source).toContain(".filter((provider) => provider.type !== 'jurismind')");
    // No longer auto-promotes Jurismind to default after edit
    expect(source).not.toContain("if (provider.type === 'jurismind') {\n                  await setDefaultProvider(provider.id);");
  });
});
