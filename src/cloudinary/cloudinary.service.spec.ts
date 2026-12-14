import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryService } from './cloudinary.service';

describe('CloudinaryService.verifyImage', () => {
  const folder = 'portfolio/events/42';
  const publicId = folder + '/photo';
  const image = {
    public_id: publicId,
    resource_type: 'image',
    type: 'upload',
    format: 'jpg',
    bytes: 100,
    secure_url: 'https://res.cloudinary.com/test-cloud/image/upload/' + publicId + '.jpg',
  };
  const service = new CloudinaryService(
    new ConfigService({
      CLOUDINARY_CLOUD_NAME: 'test-cloud',
    }),
  );
  const resource = jest.spyOn(cloudinary.api, 'resource');

  afterEach(() => resource.mockReset());
  afterAll(() => resource.mockRestore());

  it.each([{ folder }, { asset_folder: folder }])(
    'accepts the correct folder in either Cloudinary mode',
    async (metadata) => {
      resource.mockResolvedValue({ ...image, ...metadata });
      await expect(service.verifyImage(folder, publicId)).resolves.toMatchObject(image);
    },
  );

  it('rejects a photo whose actual asset folder belongs to a different report', async () => {
    resource.mockResolvedValue({ ...image, folder, asset_folder: 'portfolio/events/43' });
    await expect(service.verifyImage(folder, publicId)).rejects.toThrow(
      'La fotografía no pertenece a este reportaje.',
    );
  });

  it('rejects a public ID from a different category before querying Cloudinary', async () => {
    await expect(service.verifyImage('portfolio/categories/42', publicId)).rejects.toThrow(
      'La fotografía no pertenece a esta categoría.',
    );
    expect(resource).not.toHaveBeenCalled();
  });

  it('accepts 30 MiB and rejects a file one byte larger', async () => {
    const bytes = 30 * 1024 * 1024;
    resource.mockResolvedValueOnce({ ...image, folder, bytes });
    await expect(service.verifyImage(folder, publicId)).resolves.toMatchObject({ bytes });
    resource.mockResolvedValueOnce({ ...image, folder, bytes: bytes + 1 });
    await expect(service.verifyImage(folder, publicId)).rejects.toThrow(
      'La fotografía supera el tamaño permitido.',
    );
  });
});
