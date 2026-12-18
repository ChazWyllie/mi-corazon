import React from 'react';
import { createRoot } from 'react-dom/client';
import './fonts.js';
import './styles.css';
import { MiCorazonApp } from './classic/App.jsx';
import { MEMORIES } from './data/memories.js';
import { preloadPhotos } from './data/photos.js';

createRoot(document.getElementById('root')).render(<MiCorazonApp />);

preloadPhotos(['jardin-card.jpeg', ...MEMORIES.map((m) => m.photo).filter(Boolean)]);
