import shirtSample from '../assets/shirt-sample.png'

export const COLLECTION = {
  brandName: 'ALVIS Studio',
  dropName: 'Human Artistic',
  tagline: 'Minimal pieces. Human-made. Limited drop.',
  currency: 'USD',
  telegramStatusNote: 'Invoice will be sent to Telegram automatically.',
  products: [
    {
      id: 'human-artistic-tee-offwhite',
      name: 'Human Artistic Tee',
      color: 'Off-White',
      price: 19.99,
      stock: 10,
      sizes: ['S', 'M', 'L', 'XL'],
      releaseAtISO: '2026-03-01T10:00:00+07:00',
      imageSrc: shirtSample,
      description: 'Soft heavyweight cotton, relaxed fit, clean screen print. Built for everyday.',
    },
    {
      id: 'human-artistic-tee-black',
      name: 'Hoodie',
      color: 'Jet Black',
      price: 39.99,
      stock: 10,
      sizes: ['S', 'M', 'L', 'XL'],
      releaseAtISO: '2026-03-01T10:00:00+07:00',
      imageSrc: shirtSample,
      description: 'Same cut, deeper tone. Pairs well with cargos, denim, and layered fits.',
    },
    {
      id: 'human-artistic-tee-stone',
      name: 'Human Artistic Tee',
      color: 'Stone Grey',
      price: 24.99,
      stock: 10,
      sizes: ['S', 'M', 'L', 'XL'],
      releaseAtISO: '2026-03-01T10:00:00+07:00',
      imageSrc: shirtSample,
      description: 'Neutral and clean. Premium feel with a modern silhouette.',
    },
  ],
}
