import { matchesImageType } from './image-format';
describe('firmas de imagen', () => {
  it('reconoce PNG y rechaza discrepancias con el MIME', () => {
    const png = Buffer.from('89504e470d0a1a0a', 'hex');
    expect(matchesImageType(png, 'image/png')).toBe(true);
    expect(matchesImageType(png, 'image/jpeg')).toBe(false);
    expect(matchesImageType(Buffer.from('texto'), 'image/webp')).toBe(false);
  });
});
