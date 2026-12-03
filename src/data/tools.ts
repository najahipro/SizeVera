export type CategoryId =
  | 'all'
  | 'everyday'
  | 'screens'
  | 'fashion'
  | 'paper'
  | 'home'
  | 'printable';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  accentColor: string;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'all',
    name: 'All Tools',
    shortName: 'All Tools',
    description: 'Browse the complete directory of free online measurement and calculation tools.',
    accentColor: '#2563EB',
  },
  {
    id: 'everyday',
    name: 'Everyday Measurements',
    shortName: 'Everyday',
    description: 'Quick real-world dimension measurement, calibrated on-screen rulers and size visualizers.',
    accentColor: '#2563EB',
  },
  {
    id: 'screens',
    name: 'Electronics & Screens',
    shortName: 'Screens',
    description: 'Compare TV, monitor, tablet and smartphone dimensions with aspect ratios and PPI.',
    accentColor: '#0284C7',
  },
  {
    id: 'fashion',
    name: 'Fashion & Jewellery',
    shortName: 'Fashion',
    description: 'Accurate ring sizers, shoe conversion charts, bracelet and necklace length guides.',
    accentColor: '#D97706',
  },
  {
    id: 'paper',
    name: 'Paper & Printing',
    shortName: 'Paper',
    description: 'Standard ISO & US paper sizes, photo visualizers, business card standards and DPI calculators.',
    accentColor: '#059669',
  },
  {
    id: 'home',
    name: 'Home & Dimensions',
    shortName: 'Home',
    description: 'Interior room area calculators, furniture box visualizers and tile layout estimators.',
    accentColor: '#7C3AED',
  },
  {
    id: 'printable',
    name: 'Printable Tools',
    shortName: 'Printables',
    description: 'Print-to-scale calibrated rulers, protractors, engineering millimeter grids and graph paper.',
    accentColor: '#DC2626',
  },
];

export type ToolStatus = 'available' | 'in_development';

export interface ToolItem {
  id: string;
  name: string;
  slug: string;
  category: CategoryId;
  tagline: string;
  description: string;
  keywords: string[];
  status: ToolStatus;
  badge?: string;
  iconName: string;
  path: string;
}

export const TOOLS: ToolItem[] = [
  // 1 - 5 Everyday Measurements (Row 1)
  {
    id: 'online-ruler',
    name: 'Online Ruler',
    slug: 'online-ruler',
    category: 'everyday',
    tagline: 'Calibrate your screen to measure small objects accurately.',
    description: 'Calibrate your screen to measure small objects accurately with millimeter precision.',
    keywords: ['online ruler', 'screen ruler', 'actual size ruler', 'cm ruler', 'inch ruler'],
    status: 'available',
    iconName: 'ruler',
    path: '/tools/online-ruler',
  },
  {
    id: 'actual-size-visualizer',
    name: 'Actual Size Visualizer',
    slug: 'actual-size-visualizer',
    category: 'everyday',
    tagline: 'Display cards, coins, and items at exact 1:1 true scale.',
    description: 'Visualize objects at their actual size with SizeVera. Enter dimensions in millimeters, centimeters or inches, calibrate your screen, and preview rectangles, squares and circles.',
    keywords: ['actual size', '1:1 scale', 'true size visualizer', 'screen size visualizer', 'real size online', 'cm visualizer', 'inch visualizer'],
    status: 'available',
    iconName: 'maximize',
    path: '/tools/actual-size-visualizer',
  },
  {
    id: 'object-size-comparison',
    name: 'Object Size Comparison',
    slug: 'object-size-comparison',
    category: 'everyday',
    tagline: 'Compare everyday objects and products side by side or overlaid.',
    description: 'Compare the dimensions of everyday objects side by side or overlaid on a shared scale.',
    keywords: ['size comparison', 'object size comparison', 'side by side compare', 'scale comparison', 'proportional comparison'],
    status: 'available',
    iconName: 'columns',
    path: '/tools/object-size-comparison',
  },
  {
    id: 'online-protractor',
    name: 'Online Protractor',
    slug: 'online-protractor',
    category: 'everyday',
    tagline: 'Measure angles interactively or overlay a digital protractor on your own images.',
    description: 'Measure angles interactively or overlay a digital protractor on your own images with 180° and 360° modes.',
    keywords: ['online protractor', 'angle finder', 'degree measure', '360 protractor', 'measure angles online', 'photo angle measurement'],
    status: 'available',
    iconName: 'compass',
    path: '/tools/online-protractor',
  },
  {
    id: 'circle-size-visualizer',
    name: 'Circle Size Visualizer',
    slug: 'circle-size-visualizer',
    category: 'everyday',
    tagline: 'Calculate circle dimensions and visualize the actual size of any circular object.',
    description: 'Calculate circle dimensions and visualize the actual size of any circular object.',
    keywords: ['circle visualizer', 'diameter calculator', 'circle size', 'circle area calculator', 'actual size circle'],
    status: 'available',
    iconName: 'circle',
    path: '/tools/circle-size-visualizer',
  },

  // 6 - 10 Electronics & Screens (Row 2)
  {
    id: 'tv-size-comparison',
    name: 'TV Size Comparison',
    slug: 'tv-size-comparison',
    category: 'screens',
    tagline: 'Compare TV dimensions visually and discover how much bigger your next TV will be.',
    description: 'Compare television diagonals, width, height, and screen area side by side or overlaid with wall width reference.',
    keywords: ['tv size comparison', '55 vs 65 tv', 'tv viewing distance', 'screen area comparison', 'television size compare'],
    status: 'available',
    iconName: 'tv',
    path: '/tools/tv-size-comparison',
  },
  {
    id: 'screen-size-calculator',
    name: 'Screen Size Calculator',
    slug: 'screen-size-calculator',
    category: 'screens',
    tagline: 'Calculate screen width, height, diagonal, and area from any known dimensions.',
    description: 'Calculate screen width, height, diagonal, and area from any known measurements across 6 calculation modes.',
    keywords: ['screen size calculator', 'aspect ratio diagonal', 'screen dimensions', 'display size calculator', 'screen area calculator'],
    status: 'available',
    iconName: 'monitor',
    path: '/tools/screen-size-calculator',
  },
  {
    id: 'monitor-size-comparison',
    name: 'Monitor Size Comparison',
    slug: 'monitor-size-comparison',
    category: 'screens',
    tagline: 'Compare monitor dimensions, resolution, screen area, and pixel density on a shared scale.',
    description: 'Compare monitor physical dimensions, resolution, screen area, PPI, and dual-monitor gap setup.',
    keywords: ['monitor comparison', 'ultrawide vs dual monitor', '27 vs 34 monitor', 'ppi calculator', 'pixel density comparison'],
    status: 'available',
    iconName: 'layout-grid',
    path: '/tools/monitor-size-comparison',
  },
  {
    id: 'phone-size-comparison',
    name: 'Phone Size Comparison',
    slug: 'phone-size-comparison',
    category: 'screens',
    tagline: 'Compare smartphone dimensions visually in height, width, thickness, and weight.',
    description: 'Compare smartphone dimensions visually with verified manufacturer specifications, front and side profile silhouettes.',
    keywords: ['phone size compare', 'smartphone dimensions', 'phone size comparison', 'iphone vs galaxy size', 'phone thickness comparison'],
    status: 'available',
    iconName: 'smartphone',
    path: '/tools/phone-size-comparison',
  },
  {
    id: 'aspect-ratio-calculator',
    name: 'Aspect Ratio Calculator',
    slug: 'aspect-ratio-calculator',
    category: 'screens',
    tagline: 'Calculate aspect ratios and resize dimensions proportionally without distortion.',
    description: 'Calculate aspect ratios, resize dimensions proportionally, and evaluate Fit & Fill letterbox/crop coverage.',
    keywords: ['aspect ratio calculator', '16:9 calculator', 'proportional resize', 'fit and fill calculator', 'aspect ratio finder'],
    status: 'available',
    iconName: 'ratio',
    path: '/tools/aspect-ratio-calculator',
  },

  // 11 - 15 Fashion & Jewellery (Row 3)
  {
    id: 'ring-sizer',
    name: 'Ring Sizer',
    slug: 'ring-sizer',
    category: 'fashion',
    tagline: 'Measure ring inner diameter and find your ring size on screen.',
    description: 'Measure your ring directly on screen or using finger circumference to find inner diameter and international ring sizes.',
    keywords: ['ring sizer', 'online ring sizer', 'measure ring size', 'screen ring sizer', 'ring diameter calculator'],
    status: 'available',
    iconName: 'sparkles',
    path: '/tools/ring-sizer',
  },
  {
    id: 'ring-size-converter',
    name: 'Ring Size Converter',
    slug: 'ring-size-converter',
    category: 'fashion',
    tagline: 'Convert ring sizes across US, UK, EU, Japan, Switzerland, and Hong Kong.',
    description: 'Convert ring sizes between international sizing systems and compare their inner diameter and circumference.',
    keywords: ['ring size chart', 'ring size converter', 'us to uk ring size', 'international ring size', 'iso 8653 ring converter'],
    status: 'available',
    iconName: 'refresh-cw',
    path: '/tools/ring-size-converter',
  },
  {
    id: 'shoe-size-converter',
    name: 'Shoe Size Converter',
    slug: 'shoe-size-converter',
    category: 'fashion',
    tagline: 'Compare international shoe sizes across countries and official brand charts.',
    description: 'Compare international shoe sizes across Men, Women, and Kids with foot length and official Nike, Adidas, New Balance, and Converse guides.',
    keywords: ['shoe size converter', 'us to eu shoe', 'cm to shoe size', 'shoe size chart', 'kids shoe size converter'],
    status: 'available',
    iconName: 'footprints',
    path: '/tools/shoe-size-converter',
  },
  {
    id: 'bracelet-size-calculator',
    name: 'Bracelet Size Calculator',
    slug: 'bracelet-size-calculator',
    category: 'fashion',
    tagline: 'Calculate ideal bracelet length from wrist circumference and fit preference.',
    description: 'Estimate bracelet length from wrist circumference and preferred fit with proportional circumference comparison.',
    keywords: ['bracelet size calculator', 'wrist measurement', 'bracelet length guide', 'chain bracelet size', 'wrist circumference to bracelet'],
    status: 'available',
    iconName: 'watch',
    path: '/tools/bracelet-size-calculator',
  },
  {
    id: 'necklace-length-visualizer',
    name: 'Necklace Length Visualizer',
    slug: 'necklace-length-visualizer',
    category: 'fashion',
    tagline: 'Compare necklace lengths and multi-strand layering on a reference torso.',
    description: 'Compare necklace lengths from choker to opera and preview how chains layer together on an illustrative reference torso.',
    keywords: ['necklace length visualizer', 'chain length comparison', 'necklace layering guide', 'choker to opera necklace', 'necklace visualizer'],
    status: 'available',
    iconName: 'gem',
    path: '/tools/necklace-length-visualizer',
  },

  // 16 - 20 Paper & Printing (Row 4)
  {
    id: 'paper-size-comparison',
    name: 'Paper Size Comparison',
    slug: 'paper-size-comparison',
    category: 'paper',
    tagline: 'Compare ISO A/B, JIS B, and North American paper sheets side by side.',
    description: 'Compare ISO A0–A10, ISO B, JIS B, and North American paper dimensions side by side, overlaid, or corner-anchored with area differences.',
    keywords: ['paper size comparison', 'a4 vs a3', 'a4 vs us letter', 'iso 216 paper', 'jis b4 vs iso b4', 'paper dimensions'],
    status: 'available',
    iconName: 'file-text',
    path: '/tools/paper-size-comparison',
  },
  {
    id: 'photo-size-visualizer',
    name: 'Photo Size Visualizer',
    slug: 'photo-size-visualizer',
    category: 'paper',
    tagline: 'Compare standard photo print sizes and preview crop differences.',
    description: 'Compare standard metric lab cuts and imperial photo print sizes, load local images privately, and preview Fit vs. Fill crop percentages.',
    keywords: ['photo print sizes', '4x6 vs 5x7', '8x10 photo size', 'picture frame dimensions', 'photo aspect ratio crop', 'photo print visualizer'],
    status: 'available',
    iconName: 'image',
    path: '/tools/photo-size-visualizer',
  },
  {
    id: 'business-card-size-comparison',
    name: 'Business Card Size Comparison',
    slug: 'business-card-size-comparison',
    category: 'paper',
    tagline: 'Compare international business card formats with trim, bleed, and safe margins.',
    description: 'Compare EU, US/Canada, Japanese Meishi, and international business card sizes with customizable bleed and safe prepress margins.',
    keywords: ['business card size', 'standard business card mm', 'us vs eu business card', 'japanese meishi size', 'business card bleed and trim'],
    status: 'available',
    iconName: 'credit-card',
    path: '/tools/business-card-size-comparison',
  },
  {
    id: 'envelope-size-guide',
    name: 'Envelope Size Guide',
    slug: 'envelope-size-guide',
    category: 'paper',
    tagline: 'Find suitable envelope sizes for folded documents and compare international formats.',
    description: 'Find matching ISO C-series, DL, and USPS envelopes for folded documents or compare up to four envelope formats at true proportional scale.',
    keywords: ['envelope size guide', 'c4 envelope size', 'c5 envelope dimensions', 'dl envelope size', 'us 10 envelope', 'folded paper envelope matcher'],
    status: 'available',
    iconName: 'mail',
    path: '/tools/envelope-size-guide',
  },
  {
    id: 'print-size-dpi-calculator',
    name: 'Print Size & DPI Calculator',
    slug: 'print-size-dpi-calculator',
    category: 'paper',
    tagline: 'Calculate printable image dimensions, required pixels and effective print resolution.',
    description: 'Convert image pixel dimensions to physical print size, calculate required pixels for target sheets at 300 DPI, and inspect effective PPI.',
    keywords: ['dpi calculator', 'pixels to print size', '300 dpi resolution', 'ppi calculator', 'print resolution calculator', 'megapixels for print'],
    status: 'available',
    iconName: 'printer',
    path: '/tools/print-size-dpi-calculator',
  },

  // 21 - 25 Home & Dimensions (Row 5)
  {
    id: 'box-dimension-visualizer',
    name: 'Box Dimension Visualizer',
    slug: 'box-dimension-visualizer',
    category: 'home',
    tagline: 'Visualize parcel dimensions, compare volumes, and check object fit.',
    description: 'Visualize box dimensions in isometric 3D and orthographic views, compare liter capacity and surface area, and check whether objects fit inside.',
    keywords: ['box dimensions', 'cube volume calculator', 'package visualizer', 'box capacity liters', 'object fit calculator'],
    status: 'available',
    iconName: 'box',
    path: '/tools/box-dimension-visualizer',
  },
  {
    id: 'furniture-size-visualizer',
    name: 'Furniture Size Visualizer',
    slug: 'furniture-size-visualizer',
    category: 'home',
    tagline: 'Visualize furniture in your room and check clearances and floor space.',
    description: 'Visualize furniture footprints in your room, check wall clearances, and calculate exact occupied floor area and occupancy percentage.',
    keywords: ['furniture size visualizer', 'room floor plan', 'furniture fit calculator', 'doorway clearance', 'floor occupancy calculator'],
    status: 'available',
    iconName: 'armchair',
    path: '/tools/furniture-size-visualizer',
  },
  {
    id: 'rug-size-visualizer',
    name: 'Rug Size Visualizer',
    slug: 'rug-size-visualizer',
    category: 'home',
    tagline: 'Compare standard area rug sizes in rooms under furniture.',
    description: 'Compare standard rug sizes under furniture, visualize room coverage, and view side by side or overlay footprints.',
    keywords: ['rug size guide', 'living room rug visualizer', '5x8 rug size', '8x10 rug in room', 'area rug calculator'],
    status: 'available',
    iconName: 'grid',
    path: '/tools/rug-size-visualizer',
  },
  {
    id: 'room-area-calculator',
    name: 'Room Area Calculator',
    slug: 'room-area-calculator',
    category: 'home',
    tagline: 'Calculate floor area and perimeter for rectangular, L-shaped, and combined rooms.',
    description: 'Calculate floor area and perimeter for rectangular, square, L-shaped, and combined multi-section rooms with flooring pack estimator.',
    keywords: ['room area calculator', 'square footage calculator', 'l-shaped room area', 'flooring calculator', 'room perimeter calculator'],
    status: 'available',
    iconName: 'home',
    path: '/tools/room-area-calculator',
  },
  {
    id: 'tile-layout-calculator',
    name: 'Tile Layout Calculator',
    slug: 'tile-layout-calculator',
    category: 'home',
    tagline: 'Calculate tile quantities, visualize straight grids, and estimate boxes needed.',
    description: 'Calculate tile quantities, visualize straight grid layouts, highlight border cuts, and estimate boxes needed with grout and waste allowances.',
    keywords: ['tile calculator', 'tile layout calculator', 'floor tile estimator', 'grout joint spacing', 'tile boxes needed'],
    status: 'available',
    iconName: 'trello',
    path: '/tools/tile-layout-calculator',
  },

  // 26 - 30 Printable Tools (Row 6)
  {
    id: 'printable-ruler',
    name: 'Printable Ruler',
    slug: 'printable-ruler',
    category: 'printable',
    tagline: 'Download printable 30cm and 12-inch PDF rulers.',
    description: 'Download printable 30cm and 12-inch PDF rulers with calibration boxes.',
    keywords: ['printable ruler pdf', 'true to scale ruler'],
    status: 'available',
    iconName: 'file-check',
    path: '/tools/printable-ruler',
  },
  {
    id: 'printable-ring-sizer',
    name: 'Printable Ring Sizer',
    slug: 'printable-ring-sizer',
    category: 'printable',
    tagline: 'Print a true-scale paper ring sizer strip and chart.',
    description: 'Print a true-scale paper ring sizer strip and chart with standard credit card check.',
    keywords: ['printable ring sizer', 'ring sizer pdf'],
    status: 'available',
    iconName: 'printer',
    path: '/tools/printable-ring-sizer',
  },
  {
    id: 'printable-protractor',
    name: 'Printable Protractor',
    slug: 'printable-protractor',
    category: 'printable',
    tagline: 'Download high-contrast 180 and 360 degree protractors.',
    description: 'Download high-contrast 180 and 360 degree protractors ready to print on A4/Letter.',
    keywords: ['printable protractor', 'paper protractor pdf'],
    status: 'available',
    iconName: 'compass',
    path: '/tools/printable-protractor',
  },
  {
    id: 'graph-paper-generator',
    name: 'Graph Paper Generator',
    slug: 'graph-paper-generator',
    category: 'printable',
    tagline: 'Generate printable 1mm, 5mm, and quarter-inch graph paper.',
    description: 'Generate printable 1mm, 5mm, and quarter-inch graph paper in vector PDF format.',
    keywords: ['graph paper generator', 'printable graph paper'],
    status: 'available',
    iconName: 'grid',
    path: '/tools/graph-paper-generator',
  },
  {
    id: 'custom-grid-paper-generator',
    name: 'Custom Grid Paper',
    slug: 'custom-grid-paper-generator',
    category: 'printable',
    tagline: 'Create dot grid, isometric, and custom-spaced PDF sheets.',
    description: 'Create dot grid, isometric, and custom-spaced PDF sheets for sketches and notes.',
    keywords: ['dot grid paper', 'custom grid generator'],
    status: 'available',
    iconName: 'sliders',
    path: '/tools/custom-grid-paper-generator',
  },
];

export interface BlogPostItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author?: string;
  readTime: string;
  publishedDate: string;
  isoDate?: string;
  status: 'published' | 'draft';
  illustrationType: 'ring' | 'ruler' | 'tv' | 'paper' | 'cover';
  coverImage?: string;
  coverImageAlt?: string;
  featured?: boolean;
  path: string;
}

export const BLOG_POSTS: BlogPostItem[] = [
  {
    id: 'meet-sizevera',
    slug: 'meet-sizevera',
    title: 'Meet SizeVera: A Smarter Way to Measure the World',
    excerpt: 'SizeVera is an independent online platform offering 30 free measurement, size comparison, conversion, and visualization tools across six everyday categories.',
    category: 'Our Story',
    author: 'SizeVera',
    readTime: '4 min read',
    publishedDate: 'December 2, 2026',
    isoDate: '2026-12-02',
    status: 'published',
    illustrationType: 'cover',
    coverImage: '/images/blog/meet-sizevera.webp',
    coverImageAlt: 'Meet SizeVera — Measure anything. Compare everything. Official SizeVera brand cover.',
    featured: true,
    path: '/blog/meet-sizevera/',
  },
  {
    id: 'how-to-measure-ring-size',
    slug: 'how-to-measure-ring-size',
    title: 'How to Measure Your Ring Size at Home: 3 Easy Methods',
    excerpt: 'Learn three practical ways to estimate your ring size at home using an existing ring, a calibrated online ring sizer, or a 100% scale printable ring size guide.',
    category: 'Fashion & Jewellery',
    author: 'SizeVera',
    readTime: '5 min read',
    publishedDate: 'December 3, 2026',
    isoDate: '2026-12-03',
    status: 'published',
    illustrationType: 'cover',
    coverImage: '/images/blog/how-to-measure-ring-size.webp',
    coverImageAlt: 'Hand-drawn illustration of a ring, ruler and inner diameter measurement arrow on a pastel blue background.',
    featured: false,
    path: '/blog/how-to-measure-ring-size/',
  },
  {
    id: 'how-to-use-online-ruler',
    slug: 'how-to-use-online-ruler',
    title: 'How to Use an Online Ruler Accurately: A Step-by-Step Guide',
    excerpt: 'Learn how to calibrate your screen and use a free online ruler to measure objects in actual size, centimeters, millimeters and inches.',
    category: 'Everyday Measurements',
    author: 'SizeVera',
    readTime: '6 min read',
    publishedDate: 'December 3, 2026',
    isoDate: '2026-12-03',
    status: 'published',
    illustrationType: 'cover',
    coverImage: '/images/blog/how-to-use-online-ruler.webp',
    coverImageAlt: 'Hand-drawn illustration of a computer screen displaying a blue digital ruler on a pastel mint-green background.',
    featured: false,
    path: '/blog/how-to-use-online-ruler/',
  },
  {
    id: 'how-to-calculate-square-footage',
    slug: 'how-to-calculate-square-footage',
    title: 'How to Calculate the Square Footage of a Room: A Complete Guide',
    excerpt: 'Learn how to calculate square footage for rectangular and irregular rooms, convert square feet to square meters, and estimate flooring requirements.',
    category: 'Home & Dimensions',
    author: 'SizeVera',
    readTime: '7 min read',
    publishedDate: 'December 3, 2026',
    isoDate: '2026-12-03',
    status: 'published',
    illustrationType: 'cover',
    coverImage: '/images/blog/how-to-calculate-square-footage.webp',
    coverImageAlt: 'Hand-drawn illustration of a rectangular room area with a square grid, square footage symbol and measurement arrows on a pastel lavender background.',
    featured: false,
    path: '/blog/how-to-calculate-square-footage/',
  },
  // Private drafts (unpublished — excluded from public routes, listings, and sitemap)
  {
    id: '55-vs-65-inch-tv-size-comparison',
    slug: '55-vs-65-inch-tv-size-comparison',
    title: '55 vs 65 Inch TV: Size Comparison',
    excerpt: 'Discover the exact 40% surface area difference between 55" and 65" screens and calculate the ideal viewing distance for your room.',
    category: 'Electronics & Screens',
    readTime: '6 min read',
    publishedDate: 'November 2026',
    status: 'draft',
    illustrationType: 'tv',
    path: '/blog/55-vs-65-inch-tv-size-comparison',
  },
  {
    id: 'a4-vs-a5-paper-whats-the-difference',
    slug: 'a4-vs-a5-paper-whats-the-difference',
    title: "A4 vs A5 Paper: What's the Difference?",
    excerpt: 'Understanding the √2 geometric ratio of the international ISO 216 paper standard and how A-series sheets fold perfectly in half.',
    category: 'Paper & Printing',
    readTime: '3 min read',
    publishedDate: 'November 2026',
    status: 'draft',
    illustrationType: 'paper',
    path: '/blog/a4-vs-a5-paper-whats-the-difference',
  },
];

export const PUBLISHED_BLOG_POSTS: BlogPostItem[] = BLOG_POSTS.filter(
  post => post.status === 'published'
);

export const DRAFT_BLOG_POSTS: BlogPostItem[] = BLOG_POSTS.filter(
  post => post.status === 'draft'
);
