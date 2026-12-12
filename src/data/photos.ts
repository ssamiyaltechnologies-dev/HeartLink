// Illustrated placeholder photography bundled with the prototype.
export const PHOTOS: number[] = [
  require('../../assets/photos/p00.jpg'), require('../../assets/photos/p01.jpg'), require('../../assets/photos/p02.jpg'),
  require('../../assets/photos/p03.jpg'), require('../../assets/photos/p04.jpg'), require('../../assets/photos/p05.jpg'),
  require('../../assets/photos/p06.jpg'), require('../../assets/photos/p07.jpg'), require('../../assets/photos/p08.jpg'),
  require('../../assets/photos/p09.jpg'), require('../../assets/photos/p10.jpg'), require('../../assets/photos/p11.jpg'),
  require('../../assets/photos/p12.jpg'), require('../../assets/photos/p13.jpg'), require('../../assets/photos/p14.jpg'),
  require('../../assets/photos/p15.jpg'), require('../../assets/photos/p16.jpg'), require('../../assets/photos/p17.jpg'),
  require('../../assets/photos/p18.jpg'), require('../../assets/photos/p19.jpg'), require('../../assets/photos/p20.jpg'),
  require('../../assets/photos/p21.jpg'), require('../../assets/photos/p22.jpg'), require('../../assets/photos/p23.jpg'),
  require('../../assets/photos/p24.jpg'), require('../../assets/photos/p25.jpg'), require('../../assets/photos/p26.jpg'),
  require('../../assets/photos/p27.jpg'), require('../../assets/photos/p28.jpg'), require('../../assets/photos/p29.jpg'),
];

export const photoSet = (...idx: number[]) => idx.map((i) => PHOTOS[i % PHOTOS.length]);
