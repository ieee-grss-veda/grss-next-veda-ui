import { afterEach, expect, test, vi } from 'vitest';
import { parseAttributes } from '../../app/content/utils/mdx';

const TestMDXObject = {
  id: 'dataset-id',
  layers: [
    {
      id: 'layer-id',
      name: 'Test Layer',
      type: 'raster',
    },
  ],
};

test('Parsing adds parent dataset id', () => {
  const parsed = parseAttributes(TestMDXObject);
  // @ts-expect-error the function is not typed yet
  const layer = parsed.layers[0];
  expect(layer.parentDataset.id).toBe(TestMDXObject.id);
});

afterEach(() => vi.unstubAllEnvs());

const layerWithEndpoint = (tileApiEndpoint: string) => ({
  id: 'dataset-id',
  layers: [{ id: 'layer-id', tileApiEndpoint }],
});

test('Fills in env placeholders in layer metadata', () => {
  vi.stubEnv('NEXT_PUBLIC_API_TITILER_CMR_ENDPOINT', 'https://tiles.test/cmr');
  const parsed: any = parseAttributes(
    layerWithEndpoint('${NEXT_PUBLIC_API_TITILER_CMR_ENDPOINT}/tilejson.json'),
  );
  expect(parsed.layers[0].tileApiEndpoint).toBe(
    'https://tiles.test/cmr/tilejson.json',
  );
});

test('Throws when a placeholder is not set or not allowed', () => {
  vi.stubEnv('NEXT_PUBLIC_API_TITILER_CMR_ENDPOINT', '');
  vi.stubEnv('PRIVATE_TOKEN', 'secret');
  for (const name of ['NEXT_PUBLIC_API_TITILER_CMR_ENDPOINT', 'PRIVATE_TOKEN'])
    expect(() => parseAttributes(layerWithEndpoint(`\${${name}}/x`))).toThrow(
      name,
    );
});
